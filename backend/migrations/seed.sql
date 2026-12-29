-- CVKita local development seed (JANGAN dijalankan di production)
-- Password semua akun seed: password123
BEGIN;

-- 1. Users (4 role)
INSERT INTO users (email, email_verified_at, password_hash, role_id)
VALUES
  ('pelamar@cvkita.local', now(), '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', (SELECT id FROM roles WHERE code = 'applicant')),
  ('umkm@cvkita.local',    now(), '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', (SELECT id FROM roles WHERE code = 'company')),
  ('admin@cvkita.local',   now(), '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', (SELECT id FROM roles WHERE code = 'admin')),
  ('engine@cvkita.local',  now(), '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', (SELECT id FROM roles WHERE code = 'engine'))
ON CONFLICT (lower(email)) DO NOTHING;

-- 2. Profil Pelamar
INSERT INTO applicants (user_id, slug, name, headline, location, work_status_id, cv_public)
SELECT
  u.id,
  'budi-santoso',
  'Budi Santoso',
  'Backend & Systems Developer',
  'Yogyakarta',
  (SELECT id FROM work_statuses WHERE code = 'open_to_work'),
  true
FROM users u
WHERE lower(u.email) = 'pelamar@cvkita.local'
ON CONFLICT (user_id) DO NOTHING;

-- 3. Profil UMKM
INSERT INTO companies (user_id, slug, name, address, description, verified_at)
SELECT
  u.id,
  'kopi-nusantara',
  'Kopi Nusantara',
  'Jl. Kaliurang Km 5, Sleman',
  'Kedai kopi lokal dan roastery skala UMKM.',
  now()
FROM users u
WHERE lower(u.email) = 'umkm@cvkita.local'
ON CONFLICT (user_id) DO NOTHING;

COMMIT;
