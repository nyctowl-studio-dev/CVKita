-- CVKita schema (PostgreSQL)
BEGIN;

-- ===== Tabel referensi: tambah = INSERT, "hapus" = is_active false =====
-- is_system = dipakai logika kode, jangan dihapus atau diganti code-nya.
CREATE TABLE roles (
  id        int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code      text NOT NULL UNIQUE,
  name      text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  is_system boolean NOT NULL DEFAULT false
);
CREATE TABLE work_statuses        (LIKE roles INCLUDING ALL);
CREATE TABLE industries           (LIKE roles INCLUDING ALL);
CREATE TABLE job_types            (LIKE roles INCLUDING ALL);
CREATE TABLE job_statuses         (LIKE roles INCLUDING ALL);
CREATE TABLE application_statuses (LIKE roles INCLUDING ALL);
CREATE TABLE photo_categories     (LIKE roles INCLUDING ALL);
CREATE TABLE notification_types   (LIKE roles INCLUDING ALL);
CREATE TABLE skills               (LIKE roles INCLUDING ALL);

-- ===== Tabel utama =====
CREATE TABLE users (
  id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email             text NOT NULL,
  email_verified_at timestamptz,
  password_hash     text,              -- NULL jika hanya login Google
  role_id           int REFERENCES roles, -- NULL sampai onboarding selesai
  blocked_at        timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_uq ON users (lower(email));

-- ===== Auth =====
CREATE TABLE oauth_accounts (
  provider         text NOT NULL,      -- 'google'
  provider_user_id text NOT NULL,      -- klaim "sub" Google, bukan email
  user_id          bigint NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (provider, provider_user_id),
  UNIQUE (user_id, provider)
);

CREATE TABLE sessions (
  token_hash bytea PRIMARY KEY,
  user_id    bigint NOT NULL REFERENCES users ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user_idx ON sessions (user_id);

CREATE TABLE auth_tokens (
  token_hash bytea PRIMARY KEY,
  user_id    bigint NOT NULL REFERENCES users ON DELETE CASCADE,
  purpose    text NOT NULL CHECK (purpose IN ('verify_email', 'reset_password')),
  expires_at timestamptz NOT NULL,
  used_at    timestamptz
);

CREATE TABLE applicants (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id        bigint NOT NULL UNIQUE REFERENCES users ON DELETE CASCADE,
  slug           text NOT NULL UNIQUE,
  name           text NOT NULL,
  headline       text,
  location       text,
  work_status_id int REFERENCES work_statuses,
  cv_public      boolean NOT NULL DEFAULT false
);

CREATE TABLE experiences (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  applicant_id bigint NOT NULL REFERENCES applicants ON DELETE CASCADE,
  title        text NOT NULL,
  organization text NOT NULL,
  start_date   date NOT NULL,
  end_date     date,
  description  text
);

CREATE TABLE educations (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  applicant_id bigint NOT NULL REFERENCES applicants ON DELETE CASCADE,
  school       text NOT NULL,
  major        text,
  start_year   int,
  end_year     int
);

CREATE TABLE applicant_skills (
  applicant_id bigint NOT NULL REFERENCES applicants ON DELETE CASCADE,
  skill_id     int NOT NULL REFERENCES skills,
  PRIMARY KEY (applicant_id, skill_id)
);

CREATE TABLE companies (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     bigint NOT NULL UNIQUE REFERENCES users ON DELETE CASCADE,
  slug        text NOT NULL UNIQUE,
  name        text NOT NULL,
  industry_id int REFERENCES industries,
  address     text,
  description text,
  verified_at timestamptz
);

CREATE TABLE company_photos (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  company_id  bigint NOT NULL REFERENCES companies ON DELETE CASCADE,
  category_id int NOT NULL REFERENCES photo_categories,
  url         text NOT NULL
);

CREATE TABLE jobs (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  company_id  bigint NOT NULL REFERENCES companies ON DELETE CASCADE,
  slug        text NOT NULL UNIQUE,
  title       text NOT NULL,
  description text NOT NULL,
  location    text,
  type_id     int NOT NULL REFERENCES job_types,
  status_id   int NOT NULL REFERENCES job_statuses,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE applications (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  job_id       bigint NOT NULL REFERENCES jobs ON DELETE CASCADE,
  applicant_id bigint NOT NULL REFERENCES applicants ON DELETE CASCADE,
  status_id    int NOT NULL REFERENCES application_statuses,
  hired_at     timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (job_id, applicant_id)
);

CREATE TABLE ratings (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  company_id   bigint NOT NULL REFERENCES companies ON DELETE CASCADE,
  applicant_id bigint NOT NULL REFERENCES applicants ON DELETE CASCADE,
  score        int NOT NULL CHECK (score BETWEEN 1 AND 5),
  review       text,
  UNIQUE (company_id, applicant_id)
);

CREATE TABLE comments (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  author_id    bigint NOT NULL REFERENCES users ON DELETE CASCADE,
  applicant_id bigint REFERENCES applicants ON DELETE CASCADE,
  job_id       bigint REFERENCES jobs ON DELETE CASCADE,
  parent_id    bigint REFERENCES comments ON DELETE CASCADE,
  body         text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  CHECK (num_nonnulls(applicant_id, job_id) = 1)
);

CREATE TABLE notifications (
  id      bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users ON DELETE CASCADE,
  type_id int NOT NULL REFERENCES notification_types,
  link    text NOT NULL,
  read_at timestamptz
);

CREATE TABLE slug_history (
  entity_type text NOT NULL CHECK (entity_type IN ('applicant', 'company', 'job')),
  old_slug    text NOT NULL,
  entity_id   bigint NOT NULL,
  PRIMARY KEY (entity_type, old_slug)
);

-- ===== Data awal =====
INSERT INTO roles (code, name, is_system) VALUES
  ('applicant', 'Pelamar', true),
  ('company', 'UMKM', true),
  ('admin', 'Admin', true),
  ('engine', 'Engine', true)
ON CONFLICT (code) DO NOTHING;
INSERT INTO work_statuses (code, name) VALUES
  ('open_to_work', 'Open To Work'), ('open_to_intern', 'Open To Intern');
INSERT INTO job_types (code, name) VALUES ('kerja', 'Kerja'), ('magang', 'Magang');
INSERT INTO job_statuses (code, name, is_system) VALUES
  ('open', 'Dibuka', true), ('closed', 'Ditutup', true);
INSERT INTO application_statuses (code, name, is_system) VALUES
  ('applied', 'Melamar', true), ('reviewed', 'Ditinjau', true),
  ('hired', 'Diterima', true), ('rejected', 'Ditolak', true);
INSERT INTO photo_categories (code, name) VALUES
  ('office', 'Kantor'), ('location', 'Lokasi'), ('portfolio', 'Portofolio');
INSERT INTO notification_types (code, name, is_system) VALUES
  ('application_new', 'Lamaran masuk', true), ('application_status', 'Status lamaran', true),
  ('comment_new', 'Komentar baru', true), ('comment_reply', 'Balasan', true),
  ('rating_new', 'Rating baru', true);

COMMIT;
