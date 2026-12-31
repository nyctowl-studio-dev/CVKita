package main

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/json"
	"errors"
	_ "github.com/jackc/pgx/v5/stdlib"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"strings"
	"syscall"
	"time"

	"github.com/nyctowl-studio-dev/CVKita/backend/internal/auth"
	"github.com/nyctowl-studio-dev/CVKita/backend/internal/handler"
	"github.com/nyctowl-studio-dev/CVKita/backend/internal/middleware"
)

type healthResponse struct {
	Status string `json:"status"`
}

type helloResponse struct {
	Message string `json:"message"`
	Status  string `json:"status"`
}

type errorResponse struct {
	Error string `json:"error"`
}

func main() {
	port := envOrDefault("APP_PORT", "9292")
	distDir := envOrDefault("DIST_DIR", "./dist")
	dbURL := strings.TrimSpace(os.Getenv("DATABASE_URL"))
	appOrigin := envOrDefault("APP_ORIGIN", "http://localhost:5173")
	cookieSecure := strings.EqualFold(envOrDefault("COOKIE_SECURE", "false"), "true")

	smtpHost := envOrDefault("SMTP_HOST", "127.0.0.1")
	smtpPort := envOrDefault("SMTP_PORT", "1025")
	smtpFrom := envOrDefault("SMTP_FROM", "no-reply@cvkita.local")

	if dbURL == "" {
		log.Fatal("DATABASE_URL wajib diisi")
	}

	db, err := sql.Open("pgx", dbURL)
	if err != nil {
		log.Fatalf("gagal membuka koneksi database: %v", err)
	}
	defer func() { _ = db.Close() }()

	pingCtx, pingCancel := context.WithTimeout(context.Background(), 5*time.Second)
	if err := db.PingContext(pingCtx); err != nil {
		pingCancel()
		log.Fatalf("gagal ping database: %v", err)
	}
	pingCancel()

	authRepo := auth.NewPostgresRepository(db)
	authHandler := auth.NewHandler(authRepo, cookieSecure)

	mailer := auth.NewSMTPMailer(smtpHost, smtpPort, smtpFrom)
	recoveryRepo := auth.NewPostgresRecoveryRepository(db)
	recoveryHandler := auth.NewRecoveryHandler(recoveryRepo, mailer, appOrigin)

	googleHandler := auth.NewGoogleHandler(auth.GoogleConfig{
		ClientID:     strings.TrimSpace(os.Getenv("GOOGLE_CLIENT_ID")),
		ClientSecret: strings.TrimSpace(os.Getenv("GOOGLE_CLIENT_SECRET")),
		RedirectURL:  strings.TrimSpace(os.Getenv("GOOGLE_REDIRECT_URL")),
		AppOrigin:    appOrigin,
		CookieSecure: cookieSecure,
	}, auth.NewPostgresOAuthRepository(db))

	profileHandler := &handler.ProfileHandler{DB: db}
	requireAuth := middleware.RequireAuth(func(r *http.Request) (*middleware.AuthUser, error) {
		return loadUserFromSession(r, db)
	})

	server := &http.Server{
		Addr:              ":" + port,
		Handler:           newRouter(distDir, authHandler, recoveryHandler, googleHandler, profileHandler, requireAuth),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      10 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	go func() {
		log.Printf("Server CVKita berjalan di :%s", port)
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("server error: %v", err)
		}
	}()

	<-ctx.Done()
	log.Println("Mematikan server CVKita...")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := server.Shutdown(shutdownCtx); err != nil {
		log.Fatalf("graceful shutdown gagal: %v", err)
	}
	log.Println("Server CVKita berhenti dengan aman")
}

func newRouter(
	distDir string,
	authHandler *auth.Handler,
	recoveryHandler *auth.RecoveryHandler,
	googleHandler *auth.GoogleHandler,
	profileHandler *handler.ProfileHandler,
	requireAuth func(http.Handler) http.Handler,
) http.Handler {
	mux := http.NewServeMux()

	mux.HandleFunc("/api/health", methodOnly(http.MethodGet, func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, healthResponse{Status: "ok"})
	}))

	mux.HandleFunc("/api/hello", methodOnly(http.MethodGet, func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, helloResponse{
			Message: "Hello World dari Backend Go CVKita!",
			Status:  "connected",
		})
	}))

	// --- Auth (H2) ---
	if authHandler != nil {
		mux.HandleFunc("/api/v1/auth/register", methodOnly(http.MethodPost, authHandler.Register))
		mux.HandleFunc("/api/v1/auth/login", methodOnly(http.MethodPost, authHandler.Login))
		mux.HandleFunc("/api/v1/auth/logout", methodOnly(http.MethodPost, authHandler.Logout))
		mux.HandleFunc("/api/v1/me", methodOnly(http.MethodGet, authHandler.Me))
	}

	// --- Email Verification & Password Reset ---
	if recoveryHandler != nil {
		mux.HandleFunc("/api/v1/auth/verify-email/request", methodOnly(http.MethodPost, recoveryHandler.RequestEmailVerification))
		mux.HandleFunc("/api/v1/auth/verify-email", methodOnly(http.MethodPost, recoveryHandler.ConfirmEmailVerification))
		mux.HandleFunc("/api/v1/auth/forgot-password", methodOnly(http.MethodPost, recoveryHandler.RequestPasswordReset))
		mux.HandleFunc("/api/v1/auth/reset-password", methodOnly(http.MethodPost, recoveryHandler.ConfirmPasswordReset))
	}

	// --- Google OAuth ---
	if googleHandler != nil {
		mux.HandleFunc("/api/v1/auth/google", methodOnly(http.MethodGet, googleHandler.Start))
		mux.HandleFunc("/api/v1/auth/google/callback", methodOnly(http.MethodGet, googleHandler.Callback))
	}

	// --- Onboarding & Public Profile (H4) ---
	if profileHandler != nil {
		mux.HandleFunc("GET /api/v1/in/{slug}", profileHandler.GetApplicantBySlug)
		mux.HandleFunc("GET /api/v1/company/{slug}", profileHandler.GetCompanyBySlug)
		if requireAuth != nil {
			mux.Handle("POST /api/v1/onboarding", requireAuth(http.HandlerFunc(profileHandler.Onboarding)))
		}
	}

	mux.HandleFunc("/api/", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusNotFound, errorResponse{Error: "endpoint tidak ditemukan"})
	})

	mux.Handle("/", newSPAHandler(distDir))

	return mux
}

func loadUserFromSession(r *http.Request, db *sql.DB) (*middleware.AuthUser, error) {
	cookie, err := r.Cookie(auth.SessionCookieName)
	if err != nil || strings.TrimSpace(cookie.Value) == "" {
		return nil, errors.New("missing session cookie")
	}

	tokenHash := sha256.Sum256([]byte(cookie.Value))

	var u middleware.AuthUser
	var roleCode sql.NullString
	var blockedAt sql.NullTime

	err = db.QueryRowContext(r.Context(), `
		SELECT u.id, COALESCE(r.code, ''), u.blocked_at
		FROM sessions s
		JOIN users u ON u.id = s.user_id
		LEFT JOIN roles r ON r.id = u.role_id
		WHERE s.token_hash = $1 AND s.expires_at > now()
	`, tokenHash[:]).Scan(&u.ID, &roleCode, &blockedAt)
	if err != nil {
		return nil, err
	}

	u.Role = roleCode.String
	u.IsActive = !blockedAt.Valid
	return &u, nil
}

func methodOnly(method string, next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != method {
			w.Header().Set("Allow", method)
			writeJSON(w, http.StatusMethodNotAllowed, errorResponse{Error: "metode tidak diizinkan"})
			return
		}
		next(w, r)
	}
}

func newSPAHandler(distDir string) http.Handler {
	cleanDist := filepath.Clean(distDir)
	fileServer := http.FileServer(http.Dir(cleanDist))

	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		relPath := strings.TrimPrefix(filepath.Clean("/"+r.URL.Path), "/")
		targetPath := filepath.Join(cleanDist, relPath)

		if info, err := os.Stat(targetPath); err == nil && !info.IsDir() {
			fileServer.ServeHTTP(w, r)
			return
		}

		indexPath := filepath.Join(cleanDist, "index.html")
		if _, err := os.Stat(indexPath); err != nil {
			writeJSON(w, http.StatusNotFound, errorResponse{
				Error: "frontend belum di-build; jalankan `npm run build` atau gunakan Vite dev server",
			})
			return
		}

		http.ServeFile(w, r, indexPath)
	})
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(payload); err != nil {
		log.Printf("gagal encode JSON response: %v", err)
	}
}

func envOrDefault(key, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(key)); value != "" {
		return value
	}
	return fallback
}
