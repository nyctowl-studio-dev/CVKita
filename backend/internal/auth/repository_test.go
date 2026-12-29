package auth

import (
	"database/sql"
	"testing"
	"time"
)

func TestUserToMe_NilRoleAndSlug(t *testing.T) {
	u := User{
		ID:    1,
		Email: "budi@example.com",
	}

	me := u.ToMe()
	if me.ID != 1 {
		t.Errorf("ID = %d, ingin 1", me.ID)
	}
	if me.Email != "budi@example.com" {
		t.Errorf("Email = %q, ingin budi@example.com", me.Email)
	}
	if me.Role != nil {
		t.Errorf("Role = %v, ingin nil", *me.Role)
	}
	if me.Slug != nil {
		t.Errorf("Slug = %v, ingin nil", *me.Slug)
	}
	if me.EmailVerified {
		t.Error("EmailVerified harus false")
	}
}

func TestUserToMe_WithRoleSlugAndVerified(t *testing.T) {
	u := User{
		ID:              2,
		Email:           "sari@example.com",
		EmailVerifiedAt: sql.NullTime{Time: time.Now(), Valid: true},
		Role:            sql.NullString{String: "applicant", Valid: true},
		Slug:            sql.NullString{String: "sari-putri", Valid: true},
	}

	me := u.ToMe()
	if me.Role == nil || *me.Role != "applicant" {
		t.Errorf("Role = %v, ingin applicant", me.Role)
	}
	if me.Slug == nil || *me.Slug != "sari-putri" {
		t.Errorf("Slug = %v, ingin sari-putri", me.Slug)
	}
	if !me.EmailVerified {
		t.Error("EmailVerified harus true")
	}
}
