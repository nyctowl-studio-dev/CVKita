package auth

import (
	"context"
	"crypto/subtle"
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"net/url"
	"strings"
	"time"
)

const (
	googleAuthURL         = "https://accounts.google.com/o/oauth2/v2/auth"
	googleTokenURL        = "https://oauth2.googleapis.com/token"
	googleUserInfoURL     = "https://openidconnect.googleapis.com/v1/userinfo"
	googleStateCookieName = "cvkita_oauth_state"
	googleStateTTL        = 10 * time.Minute
)

var ErrEmailNotVerifiedByProvider = errors.New("google email not verified")

type GoogleUserInfo struct {
	Sub           string `json:"sub"`
	Email         string `json:"email"`
	EmailVerified bool   `json:"email_verified"`
}

type GoogleConfig struct {
	ClientID     string
	ClientSecret string
	RedirectURL  string
	AppOrigin    string
	CookieSecure bool
}

type OAuthRepository interface {
	FindOrLinkGoogleUser(ctx context.Context, info GoogleUserInfo) (User, error)
	CreateSession(ctx context.Context, tokenHash []byte, userID int64, expiresAt time.Time) error
}

type PostgresOAuthRepository struct {
	db *sql.DB
}

func NewPostgresOAuthRepository(db *sql.DB) *PostgresOAuthRepository {
	return &PostgresOAuthRepository{db: db}
}

func (r *PostgresOAuthRepository) CreateSession(ctx context.Context, tokenHash []byte, userID int64, expiresAt time.Time) error {
	_, err := r.db.ExecContext(ctx, `
		INSERT INTO sessions (token_hash, user_id, expires_at)
		VALUES ($1, $2, $3)
	`, tokenHash, userID, expiresAt)
	return err
}

func (r *PostgresOAuthRepository) FindOrLinkGoogleUser(ctx context.Context, info GoogleUserInfo) (User, error) {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return User{}, err
	}
	defer func() { _ = tx.Rollback() }()

	// 1. Cek apakah klaim sub Google sudah tertaut di oauth_accounts
	var userID int64
	err = tx.QueryRowContext(ctx, `
		SELECT user_id FROM oauth_accounts
		WHERE provider = 'google' AND provider_user_id = $1
	`, info.Sub).Scan(&userID)

	if err == nil {
		u, err := loadUserTx(ctx, tx, userID)
		if err != nil {
			return User{}, err
		}
		if err := tx.Commit(); err != nil {
			return User{}, err
		}
		return u, nil
	}
	if !errors.Is(err, sql.ErrNoRows) {
		return User{}, err
	}

	// 2. Belum tertaut: hanya boleh ditautkan / dibuat jika Google menyatakan email terverifikasi
	if !info.EmailVerified {
		return User{}, ErrEmailNotVerifiedByProvider
	}

	email := strings.ToLower(strings.TrimSpace(info.Email))
	var verifiedAt sql.NullTime
	err = tx.QueryRowContext(ctx, `
		SELECT id, email_verified_at FROM users WHERE lower(email) = $1
	`, email).Scan(&userID, &verifiedAt)

	switch {
	case errors.Is(err, sql.ErrNoRows):
		// Buat akun baru tanpa password_hash, email langsung terverifikasi
		if err := tx.QueryRowContext(ctx, `
			INSERT INTO users (email, email_verified_at)
			VALUES ($1, now())
			RETURNING id
		`, email).Scan(&userID); err != nil {
			return User{}, err
		}
	case err != nil:
		return User{}, err
	default:
		// Akun CVKita lama sudah ada: jika belum verifikasi email, hapus password & sesinya
		if !verifiedAt.Valid {
			if _, err := tx.ExecContext(ctx, `
				UPDATE users SET password_hash = NULL, email_verified_at = now() WHERE id = $1
			`, userID); err != nil {
				return User{}, err
			}
			if _, err := tx.ExecContext(ctx, `DELETE FROM sessions WHERE user_id = $1`, userID); err != nil {
				return User{}, err
			}
		}
	}

	// 3. Tautkan klaim sub Google ke user_id
	if _, err := tx.ExecContext(ctx, `
		INSERT INTO oauth_accounts (provider, provider_user_id, user_id)
		VALUES ('google', $1, $2)
	`, info.Sub, userID); err != nil {
		return User{}, err
	}

	u, err := loadUserTx(ctx, tx, userID)
	if err != nil {
		return User{}, err
	}
	if err := tx.Commit(); err != nil {
		return User{}, err
	}
	return u, nil
}

func loadUserTx(ctx context.Context, tx *sql.Tx, userID int64) (User, error) {
	var u User
	err := tx.QueryRowContext(ctx, `
		SELECT u.id, u.email, u.email_verified_at, u.password_hash, r.code,
		       COALESCE(a.slug, c.slug), u.blocked_at
		FROM users u
		LEFT JOIN roles r ON r.id = u.role_id
		LEFT JOIN applicants a ON a.user_id = u.id
		LEFT JOIN companies c ON c.user_id = u.id
		WHERE u.id = $1
	`, userID).Scan(&u.ID, &u.Email, &u.EmailVerifiedAt, &u.PasswordHash, &u.Role, &u.Slug, &u.BlockedAt)
	return u, err
}

type GoogleHandler struct {
	cfg     GoogleConfig
	repo    OAuthRepository
	fetchFn func(ctx context.Context, code string) (GoogleUserInfo, error)
}

func NewGoogleHandler(cfg GoogleConfig, repo OAuthRepository) *GoogleHandler {
	cfg.AppOrigin = strings.TrimRight(cfg.AppOrigin, "/")
	h := &GoogleHandler{cfg: cfg, repo: repo}
	h.fetchFn = h.exchangeAndFetchUserInfo
	return h
}

func (h *GoogleHandler) Start(w http.ResponseWriter, r *http.Request) {
	state, _, err := GenerateToken()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal memulai login Google.")
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     googleStateCookieName,
		Value:    state,
		Path:     "/",
		Expires:  time.Now().Add(googleStateTTL),
		HttpOnly: true,
		Secure:   h.cfg.CookieSecure,
		SameSite: http.SameSiteLaxMode,
	})

	q := url.Values{
		"client_id":     {h.cfg.ClientID},
		"redirect_uri":  {h.cfg.RedirectURL},
		"response_type": {"code"},
		"scope":         {"openid email profile"},
		"state":         {state},
		"prompt":        {"select_account"},
	}
	http.Redirect(w, r, googleAuthURL+"?"+q.Encode(), http.StatusFound)
}

func (h *GoogleHandler) Callback(w http.ResponseWriter, r *http.Request) {
	stateCookie, err := r.Cookie(googleStateCookieName)
	http.SetCookie(w, &http.Cookie{
		Name:     googleStateCookieName,
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
		Secure:   h.cfg.CookieSecure,
		SameSite: http.SameSiteLaxMode,
	})
	if err != nil || stateCookie.Value == "" {
		writeError(w, http.StatusBadRequest, "State OAuth tidak ditemukan.")
		return
	}

	state := r.URL.Query().Get("state")
	if subtle.ConstantTimeCompare([]byte(stateCookie.Value), []byte(state)) != 1 {
		writeError(w, http.StatusBadRequest, "State OAuth tidak valid.")
		return
	}

	code := r.URL.Query().Get("code")
	if code == "" {
		writeError(w, http.StatusBadRequest, "Kode otorisasi Google tidak ditemukan.")
		return
	}

	info, err := h.fetchFn(r.Context(), code)
	if err != nil || info.Sub == "" {
		writeError(w, http.StatusUnauthorized, "Gagal memverifikasi akun Google.")
		return
	}

	user, err := h.repo.FindOrLinkGoogleUser(r.Context(), info)
	if errors.Is(err, ErrEmailNotVerifiedByProvider) {
		writeError(w, http.StatusForbidden, "Email Google belum terverifikasi.")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal menautkan akun Google.")
		return
	}

	if user.BlockedAt.Valid {
		writeError(w, http.StatusForbidden, "Akun ini dinonaktifkan.")
		return
	}

	rawToken, tokenHash, err := GenerateToken()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal membuat sesi.")
		return
	}
	exp := time.Now().Add(SessionTTL)
	if err := h.repo.CreateSession(r.Context(), tokenHash, user.ID, exp); err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal menyimpan sesi.")
		return
	}

	SetSessionCookie(w, rawToken, exp, h.cfg.CookieSecure)

	target := h.cfg.AppOrigin + "/dashboard"
	if !user.Role.Valid {
		target = h.cfg.AppOrigin + "/onboarding"
	}
	http.Redirect(w, r, target, http.StatusFound)
}

func (h *GoogleHandler) exchangeAndFetchUserInfo(ctx context.Context, code string) (GoogleUserInfo, error) {
	form := url.Values{
		"code":          {code},
		"client_id":     {h.cfg.ClientID},
		"client_secret": {h.cfg.ClientSecret},
		"redirect_uri":  {h.cfg.RedirectURL},
		"grant_type":    {"authorization_code"},
	}

	tokenReq, err := http.NewRequestWithContext(ctx, http.MethodPost, googleTokenURL, strings.NewReader(form.Encode()))
	if err != nil {
		return GoogleUserInfo{}, err
	}
	tokenReq.Header.Set("Content-Type", "application/x-www-form-urlencoded")

	client := &http.Client{Timeout: 10 * time.Second}
	tokenResp, err := client.Do(tokenReq)
	if err != nil {
		return GoogleUserInfo{}, err
	}
	defer func() { _ = tokenResp.Body.Close() }()

	if tokenResp.StatusCode != http.StatusOK {
		return GoogleUserInfo{}, errors.New("token exchange failed")
	}

	var tokenPayload struct {
		AccessToken string `json:"access_token"`
	}
	if err := json.NewDecoder(tokenResp.Body).Decode(&tokenPayload); err != nil || tokenPayload.AccessToken == "" {
		return GoogleUserInfo{}, errors.New("missing access token")
	}

	infoReq, err := http.NewRequestWithContext(ctx, http.MethodGet, googleUserInfoURL, nil)
	if err != nil {
		return GoogleUserInfo{}, err
	}
	infoReq.Header.Set("Authorization", "Bearer "+tokenPayload.AccessToken)

	infoResp, err := client.Do(infoReq)
	if err != nil {
		return GoogleUserInfo{}, err
	}
	defer func() { _ = infoResp.Body.Close() }()

	if infoResp.StatusCode != http.StatusOK {
		return GoogleUserInfo{}, errors.New("userinfo request failed")
	}

	var info GoogleUserInfo
	if err := json.NewDecoder(infoResp.Body).Decode(&info); err != nil {
		return GoogleUserInfo{}, err
	}
	return info, nil
}
