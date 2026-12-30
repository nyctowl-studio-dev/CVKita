package auth

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"
)

const (
	PurposeVerifyEmail   = "verify_email"
	PurposeResetPassword = "reset_password"
	VerifyTokenTTL       = 24 * time.Hour
	ResetTokenTTL        = 1 * time.Hour
)

var (
	ErrTokenInvalid = errors.New("token invalid or expired")
)

type AuthToken struct {
	UserID    int64
	Purpose   string
	ExpiresAt time.Time
	UsedAt    sql.NullTime
}

type RecoveryRepository interface {
	GetUserByEmail(ctx context.Context, email string) (User, error)
	CreateAuthToken(ctx context.Context, tokenHash []byte, userID int64, purpose string, expiresAt time.Time) error
	ConsumeAuthToken(ctx context.Context, tokenHash []byte, purpose string) (int64, error)
	MarkEmailVerified(ctx context.Context, userID int64) error
	UpdatePasswordAndClearSessions(ctx context.Context, userID int64, passwordHash string) error
}

type PostgresRecoveryRepository struct {
	db *sql.DB
}

func NewPostgresRecoveryRepository(db *sql.DB) *PostgresRecoveryRepository {
	return &PostgresRecoveryRepository{db: db}
}

func (r *PostgresRecoveryRepository) GetUserByEmail(ctx context.Context, email string) (User, error) {
	email = strings.ToLower(strings.TrimSpace(email))
	var u User
	err := r.db.QueryRowContext(ctx, `
		SELECT u.id, u.email, u.email_verified_at, u.password_hash, r.code,
		       COALESCE(a.slug, c.slug), u.blocked_at
		FROM users u
		LEFT JOIN roles r ON r.id = u.role_id
		LEFT JOIN applicants a ON a.user_id = u.id
		LEFT JOIN companies c ON c.user_id = u.id
		WHERE lower(u.email) = $1
	`, email).Scan(&u.ID, &u.Email, &u.EmailVerifiedAt, &u.PasswordHash, &u.Role, &u.Slug, &u.BlockedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return User{}, ErrUserNotFound
	}
	return u, err
}

func (r *PostgresRecoveryRepository) CreateAuthToken(ctx context.Context, tokenHash []byte, userID int64, purpose string, expiresAt time.Time) error {
	_, err := r.db.ExecContext(ctx, `
		INSERT INTO auth_tokens (token_hash, user_id, purpose, expires_at)
		VALUES ($1, $2, $3, $4)
	`, tokenHash, userID, purpose, expiresAt)
	return err
}

func (r *PostgresRecoveryRepository) ConsumeAuthToken(ctx context.Context, tokenHash []byte, purpose string) (int64, error) {
	var userID int64
	err := r.db.QueryRowContext(ctx, `
		UPDATE auth_tokens
		SET used_at = now()
		WHERE token_hash = $1
		  AND purpose = $2
		  AND used_at IS NULL
		  AND expires_at > now()
		RETURNING user_id
	`, tokenHash, purpose).Scan(&userID)
	if errors.Is(err, sql.ErrNoRows) {
		return 0, ErrTokenInvalid
	}
	return userID, err
}

func (r *PostgresRecoveryRepository) MarkEmailVerified(ctx context.Context, userID int64) error {
	_, err := r.db.ExecContext(ctx, `
		UPDATE users SET email_verified_at = now() WHERE id = $1 AND email_verified_at IS NULL
	`, userID)
	return err
}

func (r *PostgresRecoveryRepository) UpdatePasswordAndClearSessions(ctx context.Context, userID int64, passwordHash string) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()

	if _, err := tx.ExecContext(ctx, `UPDATE users SET password_hash = $1 WHERE id = $2`, passwordHash, userID); err != nil {
		return err
	}
	if _, err := tx.ExecContext(ctx, `DELETE FROM sessions WHERE user_id = $1`, userID); err != nil {
		return err
	}
	return tx.Commit()
}

type RecoveryHandler struct {
	repo      RecoveryRepository
	mailer    Mailer
	appOrigin string
}

func NewRecoveryHandler(repo RecoveryRepository, mailer Mailer, appOrigin string) *RecoveryHandler {
	return &RecoveryHandler{
		repo:      repo,
		mailer:    mailer,
		appOrigin: strings.TrimRight(appOrigin, "/"),
	}
}

type emailRequest struct {
	Email string `json:"email"`
}

type tokenRequest struct {
	Token string `json:"token"`
}

type resetPasswordRequest struct {
	Token    string `json:"token"`
	Password string `json:"password"`
}

func (h *RecoveryHandler) RequestEmailVerification(w http.ResponseWriter, r *http.Request) {
	var req emailRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Format permintaan tidak valid.")
		return
	}
	email := strings.ToLower(strings.TrimSpace(req.Email))
	if email == "" {
		writeError(w, http.StatusBadRequest, "Email tidak valid.")
		return
	}

	user, err := h.repo.GetUserByEmail(r.Context(), email)
	if err == nil && !user.EmailVerifiedAt.Valid && !user.BlockedAt.Valid {
		raw, hash, err := GenerateToken()
		if err == nil {
			if err := h.repo.CreateAuthToken(r.Context(), hash, user.ID, PurposeVerifyEmail, time.Now().Add(VerifyTokenTTL)); err == nil {
				link := fmt.Sprintf("%s/verify-email?token=%s", h.appOrigin, raw)
				_ = h.mailer.Send(user.Email, "Verifikasi email CVKita", "Klik tautan berikut untuk memverifikasi email Anda:\n"+link)
			}
		}
	}

	writeJSON(w, http.StatusOK, map[string]string{
		"message": "Jika email terdaftar dan belum terverifikasi, tautan sudah dikirim.",
	})
}

func (h *RecoveryHandler) ConfirmEmailVerification(w http.ResponseWriter, r *http.Request) {
	var req tokenRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil || strings.TrimSpace(req.Token) == "" {
		writeError(w, http.StatusBadRequest, "Token tidak valid.")
		return
	}

	userID, err := h.repo.ConsumeAuthToken(r.Context(), HashToken(req.Token), PurposeVerifyEmail)
	if errors.Is(err, ErrTokenInvalid) {
		writeError(w, http.StatusBadRequest, "Tautan verifikasi tidak valid atau sudah kedaluwarsa.")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal memverifikasi email.")
		return
	}

	if err := h.repo.MarkEmailVerified(r.Context(), userID); err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal memperbarui status verifikasi.")
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{"message": "Email berhasil diverifikasi."})
}

func (h *RecoveryHandler) RequestPasswordReset(w http.ResponseWriter, r *http.Request) {
	var req emailRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Format permintaan tidak valid.")
		return
	}
	email := strings.ToLower(strings.TrimSpace(req.Email))
	if email == "" {
		writeError(w, http.StatusBadRequest, "Email tidak valid.")
		return
	}

	user, err := h.repo.GetUserByEmail(r.Context(), email)
	if err == nil && !user.BlockedAt.Valid {
		raw, hash, err := GenerateToken()
		if err == nil {
			if err := h.repo.CreateAuthToken(r.Context(), hash, user.ID, PurposeResetPassword, time.Now().Add(ResetTokenTTL)); err == nil {
				link := fmt.Sprintf("%s/reset-password?token=%s", h.appOrigin, raw)
				_ = h.mailer.Send(user.Email, "Reset kata sandi CVKita", "Klik tautan berikut untuk mengatur ulang kata sandi Anda:\n"+link)
			}
		}
	}

	// Selalu pesan generik sesuai DESIGN.md
	writeJSON(w, http.StatusOK, map[string]string{
		"message": "Jika email terdaftar, tautan sudah dikirim.",
	})
}

func (h *RecoveryHandler) ConfirmPasswordReset(w http.ResponseWriter, r *http.Request) {
	var req resetPasswordRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Format permintaan tidak valid.")
		return
	}
	if strings.TrimSpace(req.Token) == "" {
		writeError(w, http.StatusBadRequest, "Token tidak valid.")
		return
	}
	if len(req.Password) < 8 {
		writeError(w, http.StatusBadRequest, "Kata sandi minimal 8 karakter.")
		return
	}

	userID, err := h.repo.ConsumeAuthToken(r.Context(), HashToken(req.Token), PurposeResetPassword)
	if errors.Is(err, ErrTokenInvalid) {
		writeError(w, http.StatusBadRequest, "Tautan reset tidak valid atau sudah kedaluwarsa.")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal memproses reset kata sandi.")
		return
	}

	pwHash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal memproses kata sandi.")
		return
	}

	if err := h.repo.UpdatePasswordAndClearSessions(r.Context(), userID, string(pwHash)); err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal memperbarui kata sandi.")
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{"message": "Kata sandi berhasil diperbarui."})
}
