package middleware

import (
	"context"
	"net/http"
	"slices"
)

type contextKey string

const UserContextKey contextKey = "auth_user"

// Sesuaikan struct ini dengan model User/Session dari hasil H2 kamu.
type AuthUser struct {
	ID       string
	Role     string
	IsActive bool
}

// Helper untuk mengambil user dari context di handler/middleware lain.
func GetAuthUser(ctx context.Context) (*AuthUser, bool) {
	u, ok := ctx.Value(UserContextKey).(*AuthUser)
	return u, ok && u != nil
}

// 1. Wajib login & akun aktif.
// loadUser adalah fungsi untuk membaca sesi/cookie lalu mengembalikan *AuthUser.
func RequireAuth(loadUser func(r *http.Request) (*AuthUser, error)) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			user, err := loadUser(r)
			if err != nil || user == nil {
				http.Error(w, `{"error":"unauthorized"}`, http.StatusUnauthorized)
				return
			}
			if !user.IsActive {
				http.Error(w, `{"error":"account disabled"}`, http.StatusForbidden)
				return
			}

			ctx := context.WithValue(r.Context(), UserContextKey, user)
			next.ServeHTTP(w, r.WithContext(ctx))
		})
	}
}

// 2. Wajib memiliki salah satu role yang diizinkan.
// Harus dipasang SETELAH RequireAuth.
func RequireRole(allowedRoles ...string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			user, ok := GetAuthUser(r.Context())
			if !ok {
				http.Error(w, `{"error":"unauthorized"}`, http.StatusUnauthorized)
				return
			}
			if !slices.Contains(allowedRoles, user.Role) {
				http.Error(w, `{"error":"forbidden"}`, http.StatusForbidden)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}

// 3. Wajib pemilik resource (atau admin jika allowAdmin = true).
// getOwnerID mengambil ID pemilik resource dari DB berdasarkan URL param.
func RequireOwnership(
	getOwnerID func(r *http.Request) (string, error),
	allowAdmin bool,
) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			user, ok := GetAuthUser(r.Context())
			if !ok {
				http.Error(w, `{"error":"unauthorized"}`, http.StatusUnauthorized)
				return
			}
			if allowAdmin && user.Role == "admin" {
				next.ServeHTTP(w, r)
				return
			}

			ownerID, err := getOwnerID(r)
			if err != nil {
				http.Error(w, `{"error":"resource not found"}`, http.StatusNotFound)
				return
			}
			if ownerID != user.ID {
				http.Error(w, `{"error":"forbidden"}`, http.StatusForbidden)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}
