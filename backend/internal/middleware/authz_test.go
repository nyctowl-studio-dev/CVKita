package middleware

import (
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestAuthzMatrix(t *testing.T) {
	okHandler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	})

	tests := []struct {
		name         string
		user         *AuthUser
		loadErr      error
		allowedRoles []string
		ownerID      string
		allowAdmin   bool
		wantStatus   int
	}{
		{
			name:       "belum login -> 401",
			user:       nil,
			wantStatus: http.StatusUnauthorized,
		},
		{
			name:       "akun nonaktif -> 403",
			user:       &AuthUser{ID: "u1", Role: "seeker", IsActive: false},
			wantStatus: http.StatusForbidden,
		},
		{
			name:         "role salah -> 403",
			user:         &AuthUser{ID: "u1", Role: "seeker", IsActive: true},
			allowedRoles: []string{"employer"},
			wantStatus:   http.StatusForbidden,
		},
		{
			name:         "role benar bukan pemilik -> 403",
			user:         &AuthUser{ID: "u1", Role: "employer", IsActive: true},
			allowedRoles: []string{"employer"},
			ownerID:      "u2",
			wantStatus:   http.StatusForbidden,
		},
		{
			name:         "role benar pemilik -> 200",
			user:         &AuthUser{ID: "u1", Role: "employer", IsActive: true},
			allowedRoles: []string{"employer"},
			ownerID:      "u1",
			wantStatus:   http.StatusOK,
		},
		{
			name:         "admin bypass ownership -> 200",
			user:         &AuthUser{ID: "admin1", Role: "admin", IsActive: true},
			allowedRoles: []string{"employer", "admin"},
			ownerID:      "u2",
			allowAdmin:   true,
			wantStatus:   http.StatusOK,
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			chain := RequireAuth(func(r *http.Request) (*AuthUser, error) {
				if tc.loadErr != nil {
					return nil, tc.loadErr
				}
				return tc.user, nil
			})(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				h := http.Handler(okHandler)
				if tc.ownerID != "" {
					h = RequireOwnership(func(r *http.Request) (string, error) {
						return tc.ownerID, nil
					}, tc.allowAdmin)(h)
				}
				if len(tc.allowedRoles) > 0 {
					h = RequireRole(tc.allowedRoles...)(h)
				}
				h.ServeHTTP(w, r)
			}))

			req := httptest.NewRequest(http.MethodGet, "/test", nil)
			rec := httptest.NewRecorder()
			chain.ServeHTTP(rec, req)

			if rec.Code != tc.wantStatus {
				t.Fatalf("got status %d, want %d", rec.Code, tc.wantStatus)
			}
		})
	}

	_ = errors.New
}
