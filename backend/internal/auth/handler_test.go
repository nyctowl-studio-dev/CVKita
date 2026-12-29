package auth

import (
	"bytes"
	"context"
	"database/sql"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

type fakeRepo struct {
	users    map[string]User
	sessions map[string]User
	nextID   int64
}

func newFakeRepo() *fakeRepo {
	return &fakeRepo{
		users:    make(map[string]User),
		sessions: make(map[string]User),
		nextID:   1,
	}
}

func (f *fakeRepo) CreateUser(_ context.Context, email, passwordHash string) (User, error) {
	if _, exists := f.users[email]; exists {
		return User{}, ErrEmailExists
	}
	u := User{
		ID:           f.nextID,
		Email:        email,
		PasswordHash: sql.NullString{String: passwordHash, Valid: true},
	}
	f.nextID++
	f.users[email] = u
	return u, nil
}

func (f *fakeRepo) GetUserByEmail(_ context.Context, email string) (User, error) {
	u, ok := f.users[email]
	if !ok {
		return User{}, ErrUserNotFound
	}
	return u, nil
}

func (f *fakeRepo) CreateSession(_ context.Context, tokenHash []byte, userID int64, _ time.Time) error {
	for _, u := range f.users {
		if u.ID == userID {
			f.sessions[string(tokenHash)] = u
			return nil
		}
	}
	return ErrUserNotFound
}

func (f *fakeRepo) GetUserBySessionHash(_ context.Context, tokenHash []byte) (User, error) {
	u, ok := f.sessions[string(tokenHash)]
	if !ok {
		return User{}, ErrSessionNotFound
	}
	return u, nil
}

func (f *fakeRepo) DeleteSession(_ context.Context, tokenHash []byte) error {
	delete(f.sessions, string(tokenHash))
	return nil
}

func TestRegisterLoginMeLogoutFlow(t *testing.T) {
	repo := newFakeRepo()
	h := NewHandler(repo, false)

	// 1. Register
	body := bytes.NewBufferString(`{"email":"habib@example.com","password":"password123"}`)
	req := httptest.NewRequest(http.MethodPost, "/api/v1/auth/register", body)
	rec := httptest.NewRecorder()
	h.Register(rec, req)

	if rec.Code != http.StatusCreated {
		t.Fatalf("Register status = %d, ingin 201 (%s)", rec.Code, rec.Body.String())
	}

	var me MeResponse
	if err := json.Unmarshal(rec.Body.Bytes(), &me); err != nil {
		t.Fatalf("unmarshal register response error = %v", err)
	}
	if me.Email != "habib@example.com" || me.Role != nil || me.EmailVerified {
		t.Fatalf("unexpected MeResponse: %+v", me)
	}

	cookies := rec.Result().Cookies()
	if len(cookies) != 1 || cookies[0].Name != SessionCookieName {
		t.Fatal("cookie sesi tidak dikirim saat register")
	}

	// 2. Me (dengan cookie valid)
	reqMe := httptest.NewRequest(http.MethodGet, "/api/v1/me", nil)
	reqMe.AddCookie(cookies[0])
	recMe := httptest.NewRecorder()
	h.Me(recMe, reqMe)
	if recMe.Code != http.StatusOK {
		t.Fatalf("Me status = %d, ingin 200", recMe.Code)
	}

	// 3. Logout
	reqLogout := httptest.NewRequest(http.MethodPost, "/api/v1/auth/logout", nil)
	reqLogout.AddCookie(cookies[0])
	recLogout := httptest.NewRecorder()
	h.Logout(recLogout, reqLogout)
	if recLogout.Code != http.StatusNoContent {
		t.Fatalf("Logout status = %d, ingin 204", recLogout.Code)
	}

	// 4. Me setelah logout harus 401
	reqMe2 := httptest.NewRequest(http.MethodGet, "/api/v1/me", nil)
	reqMe2.AddCookie(cookies[0])
	recMe2 := httptest.NewRecorder()
	h.Me(recMe2, reqMe2)
	if recMe2.Code != http.StatusUnauthorized {
		t.Fatalf("Me setelah logout status = %d, ingin 401", recMe2.Code)
	}

	// 5. Login password salah -> 401 generik
	badLogin := bytes.NewBufferString(`{"email":"habib@example.com","password":"wrongpassword"}`)
	reqBad := httptest.NewRequest(http.MethodPost, "/api/v1/auth/login", badLogin)
	recBad := httptest.NewRecorder()
	h.Login(recBad, reqBad)
	if recBad.Code != http.StatusUnauthorized {
		t.Fatalf("bad Login status = %d, ingin 401", recBad.Code)
	}
}

func TestLoginBlockedAccount(t *testing.T) {
	repo := newFakeRepo()
	h := NewHandler(repo, false)

	repo.users["blocked@example.com"] = User{
		ID:           99,
		Email:        "blocked@example.com",
		PasswordHash: sql.NullString{String: "dummy", Valid: true},
		BlockedAt:    sql.NullTime{Time: time.Now(), Valid: true},
	}

	body := bytes.NewBufferString(`{"email":"blocked@example.com","password":"password123"}`)
	req := httptest.NewRequest(http.MethodPost, "/api/v1/auth/login", body)
	rec := httptest.NewRecorder()
	h.Login(rec, req)

	if rec.Code != http.StatusForbidden {
		t.Fatalf("blocked Login status = %d, ingin 403", rec.Code)
	}
}
