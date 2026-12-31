package handler

import (
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"github.com/nyctowl-studio-dev/CVKita/backend/internal/middleware"
	"github.com/nyctowl-studio-dev/CVKita/backend/internal/slug"
)

type ProfileHandler struct {
	DB *sql.DB
}

type OnboardingReq struct {
	Role        string  `json:"role"` // "applicant" | "company"
	Name        string  `json:"name"`
	Slug        string  `json:"slug"`
	Headline    *string `json:"headline"`
	Location    *string `json:"location"`
	Address     *string `json:"address"`
	Description *string `json:"description"`
}

func (h *ProfileHandler) Onboarding(w http.ResponseWriter, r *http.Request) {
	user, ok := middleware.GetAuthUser(r.Context())
	if !ok {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}

	var req OnboardingReq
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 64<<10)).Decode(&req); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "invalid json"})
		return
	}

	// Pengguna tidak boleh memilih role admin/engine
	if req.Role != "applicant" && req.Role != "company" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "peran harus applicant atau company"})
		return
	}
	name := strings.TrimSpace(req.Name)
	if name == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "nama wajib diisi"})
		return
	}
	cleanSlug := slug.Normalize(req.Slug)
	if cleanSlug == "" {
		cleanSlug = slug.Normalize(name)
	}
	if !slug.IsValid(cleanSlug) {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "slug tidak valid (3-60 karakter, huruf kecil/angka/strip)"})
		return
	}

	tx, err := h.DB.BeginTx(r.Context(), nil)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "db error"})
		return
	}
	defer func() { _ = tx.Rollback() }()

	// Pastikan user belum onboarding
	var existingRole sql.NullInt64
	if err := tx.QueryRowContext(r.Context(), `SELECT role_id FROM users WHERE id = $1 FOR UPDATE`, user.ID).Scan(&existingRole); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "db error"})
		return
	}
	if existingRole.Valid {
		writeJSON(w, http.StatusConflict, map[string]string{"error": "onboarding sudah selesai"})
		return
	}

	// Slug lama milik profil lain tidak boleh dipakai ulang
	var usedBefore bool
	if err := tx.QueryRowContext(r.Context(), `
		SELECT EXISTS (
			SELECT 1 FROM slug_history WHERE entity_type = $1 AND old_slug = $2
		)
	`, req.Role, cleanSlug).Scan(&usedBefore); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "db error"})
		return
	}
	if usedBefore {
		writeJSON(w, http.StatusConflict, map[string]string{"error": "slug sudah dipakai"})
		return
	}

	// Set role_id
	if _, err := tx.ExecContext(r.Context(), `
		UPDATE users
		SET role_id = (SELECT id FROM roles WHERE code = $1)
		WHERE id = $2
	`, req.Role, user.ID); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "gagal menyimpan peran"})
		return
	}

	// Insert profil sesuai peran
	if req.Role == "applicant" {
		_, err = tx.ExecContext(r.Context(), `
			INSERT INTO applicants (user_id, slug, name, headline, location)
			VALUES ($1, $2, $3, $4, $5)
		`, user.ID, cleanSlug, name, req.Headline, req.Location)
	} else {
		_, err = tx.ExecContext(r.Context(), `
			INSERT INTO companies (user_id, slug, name, address, description)
			VALUES ($1, $2, $3, $4, $5)
		`, user.ID, cleanSlug, name, req.Address, req.Description)
	}
	if err != nil {
		// Unique violation pada slug
		if strings.Contains(err.Error(), "23505") {
			writeJSON(w, http.StatusConflict, map[string]string{"error": "slug sudah dipakai"})
			return
		}
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "gagal menyimpan profil"})
		return
	}

	if err := tx.Commit(); err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "gagal commit"})
		return
	}

	writeJSON(w, http.StatusCreated, map[string]any{
		"role": req.Role,
		"slug": cleanSlug,
	})
}

func (h *ProfileHandler) GetApplicantBySlug(w http.ResponseWriter, r *http.Request) {
	s := r.PathValue("slug")
	var resp struct {
		ID         int64   `json:"id"`
		Slug       string  `json:"slug"`
		Name       string  `json:"name"`
		Headline   *string `json:"headline"`
		Location   *string `json:"location"`
		WorkStatus *string `json:"workStatus"`
		CVPublic   bool    `json:"cvPublic"`
	}
	err := h.DB.QueryRowContext(r.Context(), `
		SELECT a.id, a.slug, a.name, a.headline, a.location, ws.name, a.cv_public
		FROM applicants a
		LEFT JOIN work_statuses ws ON ws.id = a.work_status_id
		WHERE a.slug = $1
	`, s).Scan(&resp.ID, &resp.Slug, &resp.Name, &resp.Headline, &resp.Location, &resp.WorkStatus, &resp.CVPublic)
	if errors.Is(err, sql.ErrNoRows) {
		// Cek slug_history untuk redirect ke slug terbaru
		var newSlug string
		hErr := h.DB.QueryRowContext(r.Context(), `
			SELECT a.slug FROM slug_history sh
			JOIN applicants a ON a.id = sh.entity_id
			WHERE sh.entity_type = 'applicant' AND sh.old_slug = $1
		`, s).Scan(&newSlug)
		if hErr == nil {
			writeJSON(w, http.StatusMovedPermanently, map[string]string{"redirect": "/in/" + newSlug})
			return
		}
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "profil tidak ditemukan"})
		return
	}
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "db error"})
		return
	}
	writeJSON(w, http.StatusOK, resp)
}

func (h *ProfileHandler) GetCompanyBySlug(w http.ResponseWriter, r *http.Request) {
	s := r.PathValue("slug")
	var resp struct {
		ID          int64   `json:"id"`
		Slug        string  `json:"slug"`
		Name        string  `json:"name"`
		Industry    *string `json:"industry"`
		Address     *string `json:"address"`
		Description *string `json:"description"`
		Verified    bool    `json:"verified"`
	}
	err := h.DB.QueryRowContext(r.Context(), `
		SELECT c.id, c.slug, c.name, i.name, c.address, c.description, (c.verified_at IS NOT NULL)
		FROM companies c
		LEFT JOIN industries i ON i.id = c.industry_id
		WHERE c.slug = $1
	`, s).Scan(&resp.ID, &resp.Slug, &resp.Name, &resp.Industry, &resp.Address, &resp.Description, &resp.Verified)
	if errors.Is(err, sql.ErrNoRows) {
		var newSlug string
		hErr := h.DB.QueryRowContext(r.Context(), `
			SELECT c.slug FROM slug_history sh
			JOIN companies c ON c.id = sh.entity_id
			WHERE sh.entity_type = 'company' AND sh.old_slug = $1
		`, s).Scan(&newSlug)
		if hErr == nil {
			writeJSON(w, http.StatusMovedPermanently, map[string]string{"redirect": "/company/" + newSlug})
			return
		}
		writeJSON(w, http.StatusNotFound, map[string]string{"error": "perusahaan tidak ditemukan"})
		return
	}
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "db error"})
		return
	}
	writeJSON(w, http.StatusOK, resp)
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}
