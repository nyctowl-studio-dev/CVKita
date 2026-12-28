package main

import (
	"context"
	"encoding/json"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"strings"
	"syscall"
	"time"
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
	port := envOrDefault("APP_PORT", "8080")
	distDir := envOrDefault("DIST_DIR", "./dist")

	server := &http.Server{
		Addr:              ":" + port,
		Handler:           newRouter(distDir),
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

func newRouter(distDir string) http.Handler {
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

	mux.HandleFunc("/api/", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusNotFound, errorResponse{Error: "endpoint tidak ditemukan"})
	})

	mux.Handle("/", newSPAHandler(distDir))
	return mux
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
