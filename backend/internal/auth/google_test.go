package auth

import (
	"context"
	"database/sql"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

type fakeOAuthRepo struct {
	user     User
	err      error
	sessions map[string]int64
}

func (f *fakeOAuthRepo) FindOrLinkGoogleUser(_ context.Context, _ GoogleUserInfo) (User, error) {
	if f.err != nil {
		return User{}, f.err
	}
	return f.user, nil
}

func (f *fakeOAuthRepo) CreateSession(_ context.Context, tokenHash []byte, userID int64, _ time.Time) error {
	if f.sessions == nil {
		f.sessions = make(map[string]int64)
	}
	f.sessions[string(tokenHash)] = userID
	return nil
}

func TestGoogleStartSetsStateCookieAndRedirects(t *testing.T) {
	h := NewGoogleHandler(GoogleConfig{
		ClientID:    "test-client-id",
		RedirectURL: "http://localhost:9292/api/v1/auth/google/callback",
		AppOrigin:   "http://localhost:5173",
	}, &fakeOAuthRepo{})

	req := httptest.NewRequest(http.MethodGet, "/api/v1/auth/google", nil)
	rec := httptest.NewRecorder()
	h.Start(rec, req)

	if rec.Code != http.StatusFound {
		t.Fatalf("status = %d, ingin 302", rec.Code)
	}
	loc := rec.Header().Get("Location")
	if !strings.Contains(loc, "accounts.google.com") || !strings.Contains(loc, "state=") {
		t.Fatalf("redirect location tidak sesuai: %s", loc)
	}
	cookies := rec.Result().Cookies()
	if len(cookies) != 1 || cookies[0].Name != googleStateCookieName || !cookies[0].HttpOnly {
		t.Fatalf("cookie state tidak diset dengan benar: %+v", cookies)
	}
}

func TestGoogleCallbackRedirectsToOnboardingWhenNoRole(t *testing.T) {
	repo := &fakeOAuthRepo{user: User{ID: 10, Email: "habib@example.com"}}
	h := NewGoogleHandler(GoogleConfig{AppOrigin: "http://localhost:5173"}, repo)
	h.fetchFn = func(_ context.Context, _ string) (GoogleUserInfo, error) {
		return GoogleUserInfo{Sub: "google-sub-123", Email: "habib@example.com", EmailVerified: true}, nil
	}

	req := httptest.NewRequest(http.MethodGet, "/api/v1/auth/google/callback?state=valid-state&code=abc", nil)
	req.AddCookie(&http.Cookie{Name: googleStateCookieName, Value: "valid-state"})
	rec := httptest.NewRecorder()
	h.Callback(rec, req)

	if rec.Code != http.StatusFound {
		t.Fatalf("status = %d, ingin 302", rec.Code)
	}
	if loc := rec.Header().Get("Location"); loc != "http://localhost:5173/onboarding" {
		t.Fatalf("Location = %q, ingin http://localhost:5173/onboarding", loc)
	}
	if len(repo.sessions) != 1 {
		t.Fatal("sesi harus dibuat setelah callback berhasil")
	}
}

func TestGoogleCallbackRedirectsToDashboardWhenHasRole(t *testing.T) {
	repo := &fakeOAuthRepo{
		user: User{
			ID:    11,
			Email: "budi@example.com",
			Role:  sql.NullString{String: "applicant", Valid: true},
		},
	}
	h := NewGoogleHandler(GoogleConfig{AppOrigin: "http://localhost:5173"}, repo)
	h.fetchFn = func(_ context.Context, _ string) (GoogleUserInfo, error) {
		return GoogleUserInfo{Sub: "google-sub-456", Email: "budi@example.com", EmailVerified: true}, nil
	}

	req := httptest.NewRequest(http.MethodGet, "/api/v1/auth/google/callback?state=s1&code=c1", nil)
	req.AddCookie(&http.Cookie{Name: googleStateCookieName, Value: "s1"})
	rec := httptest.NewRecorder()
	h.Callback(rec, req)

	if rec.Code != http.StatusFound || rec.Header().Get("Location") != "http://localhost:5173/dashboard" {
		t.Fatalf("unexpected redirect: code=%d loc=%q", rec.Code, rec.Header().Get("Location"))
	}
}

func TestGoogleCallbackRejectsInvalidState(t *testing.T) {
	h := NewGoogleHandler(GoogleConfig{AppOrigin: "http://localhost:5173"}, &fakeOAuthRepo{})
	req := httptest.NewRequest(http.MethodGet, "/api/v1/auth/google/callback?state=wrong&code=abc", nil)
	req.AddCookie(&http.Cookie{Name: googleStateCookieName, Value: "expected"})
	rec := httptest.NewRecorder()
	h.Callback(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, ingin 400", rec.Code)
	}
}
