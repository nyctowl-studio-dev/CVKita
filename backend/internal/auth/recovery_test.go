package auth

import (
	"bytes"
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

type fakeMailer struct {
	lastTo      string
	lastSubject string
	lastBody    string
	count       int
}

func (f *fakeMailer) Send(to, subject, body string) error {
	f.lastTo = to
	f.lastSubject = subject
	f.lastBody = body
	f.count++
	return nil
}

type fakeRecoveryRepo struct {
	users           map[string]User
	tokens          map[string]AuthToken
	verified        map[int64]bool
	updatedHashes   map[int64]string
	sessionsCleared map[int64]bool
}

func newFakeRecoveryRepo() *fakeRecoveryRepo {
	return &fakeRecoveryRepo{
		users:           make(map[string]User),
		tokens:          make(map[string]AuthToken),
		verified:        make(map[int64]bool),
		updatedHashes:   make(map[int64]string),
		sessionsCleared: make(map[int64]bool),
	}
}

func (f *fakeRecoveryRepo) GetUserByEmail(_ context.Context, email string) (User, error) {
	u, ok := f.users[email]
	if !ok {
		return User{}, ErrUserNotFound
	}
	return u, nil
}

func (f *fakeRecoveryRepo) CreateAuthToken(_ context.Context, tokenHash []byte, userID int64, purpose string, expiresAt time.Time) error {
	f.tokens[string(tokenHash)] = AuthToken{
		UserID:    userID,
		Purpose:   purpose,
		ExpiresAt: expiresAt,
	}
	return nil
}

func (f *fakeRecoveryRepo) ConsumeAuthToken(_ context.Context, tokenHash []byte, purpose string) (int64, error) {
	tok, ok := f.tokens[string(tokenHash)]
	if !ok || tok.Purpose != purpose || tok.UsedAt.Valid || time.Now().After(tok.ExpiresAt) {
		return 0, ErrTokenInvalid
	}
	tok.UsedAt.Valid = true
	tok.UsedAt.Time = time.Now()
	f.tokens[string(tokenHash)] = tok
	return tok.UserID, nil
}

func (f *fakeRecoveryRepo) MarkEmailVerified(_ context.Context, userID int64) error {
	f.verified[userID] = true
	return nil
}

func (f *fakeRecoveryRepo) UpdatePasswordAndClearSessions(_ context.Context, userID int64, passwordHash string) error {
	f.updatedHashes[userID] = passwordHash
	f.sessionsCleared[userID] = true
	return nil
}

func TestEmailVerificationFlow(t *testing.T) {
	repo := newFakeRecoveryRepo()
	repo.users["habib@example.com"] = User{ID: 1, Email: "habib@example.com"}
	mailer := &fakeMailer{}
	h := NewRecoveryHandler(repo, mailer, "http://localhost:5173")

	req := httptest.NewRequest(http.MethodPost, "/api/v1/auth/verify-email/request", bytes.NewBufferString(`{"email":"habib@example.com"}`))
	rec := httptest.NewRecorder()
	h.RequestEmailVerification(rec, req)

	if rec.Code != http.StatusOK || mailer.count != 1 {
		t.Fatalf("expected 200 and 1 email sent, got code=%d count=%d", rec.Code, mailer.count)
	}
	parts := strings.Split(mailer.lastBody, "token=")
	if len(parts) != 2 {
		t.Fatalf("token not found in email body: %s", mailer.lastBody)
	}
	rawToken := strings.TrimSpace(parts[1])

	confirmReq := httptest.NewRequest(http.MethodPost, "/api/v1/auth/verify-email", bytes.NewBufferString(`{"token":"`+rawToken+`"}`))
	confirmRec := httptest.NewRecorder()
	h.ConfirmEmailVerification(confirmRec, confirmReq)

	if confirmRec.Code != http.StatusOK || !repo.verified[1] {
		t.Fatalf("expected verification success, got code=%d verified=%v", confirmRec.Code, repo.verified[1])
	}

	// Token tidak boleh dipakai dua kali
	reuseReq := httptest.NewRequest(http.MethodPost, "/api/v1/auth/verify-email", bytes.NewBufferString(`{"token":"`+rawToken+`"}`))
	reuseRec := httptest.NewRecorder()
	h.ConfirmEmailVerification(reuseRec, reuseReq)
	if reuseRec.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 on reused token, got %d", reuseRec.Code)
	}
}

func TestPasswordResetFlow(t *testing.T) {
	repo := newFakeRecoveryRepo()
	repo.users["habib@example.com"] = User{ID: 2, Email: "habib@example.com"}
	mailer := &fakeMailer{}
	h := NewRecoveryHandler(repo, mailer, "http://localhost:5173")

	// Email tidak terdaftar tetap return 200 generik tanpa kirim email
	unknownReq := httptest.NewRequest(http.MethodPost, "/api/v1/auth/forgot-password", bytes.NewBufferString(`{"email":"nobody@example.com"}`))
	unknownRec := httptest.NewRecorder()
	h.RequestPasswordReset(unknownRec, unknownReq)
	if unknownRec.Code != http.StatusOK || mailer.count != 0 {
		t.Fatalf("expected generic 200 with 0 emails, got code=%d count=%d", unknownRec.Code, mailer.count)
	}

	// Email terdaftar
	req := httptest.NewRequest(http.MethodPost, "/api/v1/auth/forgot-password", bytes.NewBufferString(`{"email":"habib@example.com"}`))
	rec := httptest.NewRecorder()
	h.RequestPasswordReset(rec, req)
	if rec.Code != http.StatusOK || mailer.count != 1 {
		t.Fatalf("expected 200 and 1 email sent, got code=%d count=%d", rec.Code, mailer.count)
	}
	rawToken := strings.TrimSpace(strings.Split(mailer.lastBody, "token=")[1])

	resetReq := httptest.NewRequest(http.MethodPost, "/api/v1/auth/reset-password", bytes.NewBufferString(`{"token":"`+rawToken+`","password":"newpassword123"}`))
	resetRec := httptest.NewRecorder()
	h.ConfirmPasswordReset(resetRec, resetReq)

	if resetRec.Code != http.StatusOK || !repo.sessionsCleared[2] || repo.updatedHashes[2] == "" {
		t.Fatalf("expected password reset and sessions cleared, got code=%d cleared=%v", resetRec.Code, repo.sessionsCleared[2])
	}
}
