package auth

import (
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"
)

type Handler struct {
	repo         Repository
	cookieSecure bool
}

func NewHandler(repo Repository, cookieSecure bool) *Handler {
	return &Handler{
		repo:         repo,
		cookieSecure: cookieSecure,
	}
}

type credentialsRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}

func (h *Handler) Register(w http.ResponseWriter, r *http.Request) {
	var req credentialsRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Format permintaan tidak valid.")
		return
	}

	email := strings.ToLower(strings.TrimSpace(req.Email))
	if email == "" || !strings.Contains(email, "@") {
		writeError(w, http.StatusBadRequest, "Email tidak valid.")
		return
	}
	if len(req.Password) < 8 {
		writeError(w, http.StatusBadRequest, "Kata sandi minimal 8 karakter.")
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal memproses kata sandi.")
		return
	}

	user, err := h.repo.CreateUser(r.Context(), email, string(hash))
	if errors.Is(err, ErrEmailExists) {
		writeError(w, http.StatusConflict, "Email sudah terdaftar.")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal membuat akun.")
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

	SetSessionCookie(w, rawToken, exp, h.cookieSecure)
	writeJSON(w, http.StatusCreated, user.ToMe())
}

func (h *Handler) Login(w http.ResponseWriter, r *http.Request) {
	var req credentialsRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "Format permintaan tidak valid.")
		return
	}

	email := strings.ToLower(strings.TrimSpace(req.Email))
	if email == "" || req.Password == "" {
		writeError(w, http.StatusUnauthorized, "Email atau kata sandi salah.")
		return
	}

	user, err := h.repo.GetUserByEmail(r.Context(), email)
	if errors.Is(err, ErrUserNotFound) || !user.PasswordHash.Valid {
		writeError(w, http.StatusUnauthorized, "Email atau kata sandi salah.")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal memproses login.")
		return
	}

	if user.BlockedAt.Valid {
		writeError(w, http.StatusForbidden, "Akun ini dinonaktifkan.")
		return
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash.String), []byte(req.Password)); err != nil {
		writeError(w, http.StatusUnauthorized, "Email atau kata sandi salah.")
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

	SetSessionCookie(w, rawToken, exp, h.cookieSecure)
	writeJSON(w, http.StatusOK, user.ToMe())
}

func (h *Handler) Logout(w http.ResponseWriter, r *http.Request) {
	if c, err := r.Cookie(SessionCookieName); err == nil && c.Value != "" {
		_ = h.repo.DeleteSession(r.Context(), HashToken(c.Value))
	}
	ClearSessionCookie(w, h.cookieSecure)
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) Me(w http.ResponseWriter, r *http.Request) {
	c, err := r.Cookie(SessionCookieName)
	if err != nil || c.Value == "" {
		writeError(w, http.StatusUnauthorized, "Belum masuk.")
		return
	}

	user, err := h.repo.GetUserBySessionHash(r.Context(), HashToken(c.Value))
	if errors.Is(err, ErrSessionNotFound) {
		ClearSessionCookie(w, h.cookieSecure)
		writeError(w, http.StatusUnauthorized, "Sesi tidak valid atau telah berakhir.")
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Gagal memuat profil.")
		return
	}

	if user.BlockedAt.Valid {
		ClearSessionCookie(w, h.cookieSecure)
		writeError(w, http.StatusForbidden, "Akun ini dinonaktifkan.")
		return
	}

	writeJSON(w, http.StatusOK, user.ToMe())
}
