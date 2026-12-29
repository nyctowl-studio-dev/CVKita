package auth

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"
)

var (
	ErrUserNotFound    = errors.New("user not found")
	ErrEmailExists     = errors.New("email already exists")
	ErrSessionNotFound = errors.New("session not found")
)

type User struct {
	ID              int64
	Email           string
	EmailVerifiedAt sql.NullTime
	PasswordHash    sql.NullString
	Role            sql.NullString
	Slug            sql.NullString
	BlockedAt       sql.NullTime
}

type MeResponse struct {
	ID            int64   `json:"id"`
	Email         string  `json:"email"`
	Role          *string `json:"role"`
	Slug          *string `json:"slug"`
	EmailVerified bool    `json:"emailVerified"`
}

func (u User) ToMe() MeResponse {
	var role, slug *string
	if u.Role.Valid {
		r := u.Role.String
		role = &r
	}
	if u.Slug.Valid {
		s := u.Slug.String
		slug = &s
	}
	return MeResponse{
		ID:            u.ID,
		Email:         u.Email,
		Role:          role,
		Slug:          slug,
		EmailVerified: u.EmailVerifiedAt.Valid,
	}
}

type Repository interface {
	CreateUser(ctx context.Context, email, passwordHash string) (User, error)
	GetUserByEmail(ctx context.Context, email string) (User, error)
	CreateSession(ctx context.Context, tokenHash []byte, userID int64, expiresAt time.Time) error
	GetUserBySessionHash(ctx context.Context, tokenHash []byte) (User, error)
	DeleteSession(ctx context.Context, tokenHash []byte) error
}

type PostgresRepository struct {
	db *sql.DB
}

func NewPostgresRepository(db *sql.DB) *PostgresRepository {
	return &PostgresRepository{db: db}
}

func (r *PostgresRepository) CreateUser(ctx context.Context, email, passwordHash string) (User, error) {
	email = strings.ToLower(strings.TrimSpace(email))
	var u User
	err := r.db.QueryRowContext(ctx, `
		INSERT INTO users (email, password_hash)
		VALUES ($1, $2)
		RETURNING id, email, email_verified_at, password_hash, blocked_at
	`, email, passwordHash).Scan(&u.ID, &u.Email, &u.EmailVerifiedAt, &u.PasswordHash, &u.BlockedAt)
	if err != nil {
		if strings.Contains(strings.ToLower(err.Error()), "duplicate") || strings.Contains(strings.ToLower(err.Error()), "unique") {
			return User{}, ErrEmailExists
		}
		return User{}, err
	}
	return u, nil
}

func (r *PostgresRepository) GetUserByEmail(ctx context.Context, email string) (User, error) {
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
	if err != nil {
		return User{}, err
	}
	return u, nil
}

func (r *PostgresRepository) CreateSession(ctx context.Context, tokenHash []byte, userID int64, expiresAt time.Time) error {
	_, err := r.db.ExecContext(ctx, `
		INSERT INTO sessions (token_hash, user_id, expires_at)
		VALUES ($1, $2, $3)
	`, tokenHash, userID, expiresAt)
	return err
}

func (r *PostgresRepository) GetUserBySessionHash(ctx context.Context, tokenHash []byte) (User, error) {
	var u User
	err := r.db.QueryRowContext(ctx, `
		SELECT u.id, u.email, u.email_verified_at, u.password_hash, r.code,
		       COALESCE(a.slug, c.slug), u.blocked_at
		FROM sessions s
		JOIN users u ON u.id = s.user_id
		LEFT JOIN roles r ON r.id = u.role_id
		LEFT JOIN applicants a ON a.user_id = u.id
		LEFT JOIN companies c ON c.user_id = u.id
		WHERE s.token_hash = $1 AND s.expires_at > now()
	`, tokenHash).Scan(&u.ID, &u.Email, &u.EmailVerifiedAt, &u.PasswordHash, &u.Role, &u.Slug, &u.BlockedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return User{}, ErrSessionNotFound
	}
	if err != nil {
		return User{}, err
	}
	return u, nil
}

func (r *PostgresRepository) DeleteSession(ctx context.Context, tokenHash []byte) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM sessions WHERE token_hash = $1`, tokenHash)
	return err
}
