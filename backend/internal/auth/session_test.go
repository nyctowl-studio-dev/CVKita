package auth

import (
	"bytes"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestGenerateAndHashToken(t *testing.T) {
	raw1, hash1, err := GenerateToken()
	if err != nil {
		t.Fatalf("GenerateToken() error = %v", err)
	}
	raw2, hash2, err := GenerateToken()
	if err != nil {
		t.Fatalf("GenerateToken() error = %v", err)
	}

	if raw1 == "" || raw2 == "" {
		t.Fatal("raw token tidak boleh kosong")
	}
	if raw1 == raw2 {
		t.Fatal("dua token berturut-turut tidak boleh sama")
	}
	if len(hash1) != 32 {
		t.Fatalf("panjang SHA-256 hash harus 32 byte, dapat %d", len(hash1))
	}
	if bytes.Equal(hash1, hash2) {
		t.Fatal("dua hash token berbeda tidak boleh sama")
	}
	if !bytes.Equal(HashToken(raw1), hash1) {
		t.Fatal("HashToken(raw1) harus identik dengan hash1")
	}
}

func TestSetSessionCookie(t *testing.T) {
	rec := httptest.NewRecorder()
	exp := time.Now().Add(SessionTTL).UTC().Truncate(time.Second)

	SetSessionCookie(rec, "dummy-token", exp, true)

	cookies := rec.Result().Cookies()
	if len(cookies) != 1 {
		t.Fatalf("harapan 1 cookie, dapat %d", len(cookies))
	}
	c := cookies[0]
	if c.Name != SessionCookieName {
		t.Errorf("Name = %q, ingin %q", c.Name, SessionCookieName)
	}
	if c.Value != "dummy-token" {
		t.Errorf("Value = %q, ingin %q", c.Value, "dummy-token")
	}
	if !c.HttpOnly {
		t.Error("HttpOnly harus true")
	}
	if !c.Secure {
		t.Error("Secure harus true saat parameter secure=true")
	}
	if c.SameSite != http.SameSiteLaxMode {
		t.Errorf("SameSite = %v, ingin %v", c.SameSite, http.SameSiteLaxMode)
	}
	if c.Path != "/" {
		t.Errorf("Path = %q, ingin /", c.Path)
	}
}

func TestClearSessionCookie(t *testing.T) {
	rec := httptest.NewRecorder()

	ClearSessionCookie(rec, false)

	cookies := rec.Result().Cookies()
	if len(cookies) != 1 {
		t.Fatalf("harapan 1 cookie, dapat %d", len(cookies))
	}
	c := cookies[0]
	if c.Name != SessionCookieName {
		t.Errorf("Name = %q, ingin %q", c.Name, SessionCookieName)
	}
	if c.Value != "" {
		t.Errorf("Value = %q, ingin kosong", c.Value)
	}
	if c.MaxAge != -1 {
		t.Errorf("MaxAge = %d, ingin -1", c.MaxAge)
	}
	if !c.HttpOnly {
		t.Error("HttpOnly harus true")
	}
}
