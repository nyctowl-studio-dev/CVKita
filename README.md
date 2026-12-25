# CVKita (MVP — Single Tenant)

Platform penghubung Pelamar dan UMKM dengan sistem rating, tracking hired (global & per UMKM), komentar (CV & loker), dan notifikasi.

- **Stack:** Preact (Vite + TypeScript) + Golang + PostgreSQL 16
- **Arsitektur:** Single-image app (frontend di-build & di-serve oleh binary Go) + container PostgreSQL terpisah
- **Repo Strategy:** Private monorepo, 2 developer, alur **Branch → PR/MR → Build & Push GHCR**

---

## Struktur Proyek

```text
cvkita/
├── .github/workflows/ci-cd.yml   # Pipeline test -> build & push ke GHCR
├── backend/                      # Golang API + static file serving
│   ├── cmd/api/main.go
│   ├── internal/                 # auth, business, job, application
│   ├── migrations/               # Skema SQL PostgreSQL
│   ├── go.mod
│   └── go.sum
├── frontend/                     # Preact (Vite)
│   ├── src/
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.ts            # Proxy /api ke :8080 saat local dev
├── ml/                           # Diabaikan Docker (.dockerignore) untuk MVP
├── Dockerfile                    # Multi-stage build (Preact -> Go -> Alpine)
├── compose.yaml                  # Orkestrasi app + PostgreSQL + volumes
├── .dockerignore
└── .env.example
```

---

## Prasyarat

- **Git**
- **Docker** & **Docker Compose** (v2+)
- **Node.js 22+** & `npm`
- **Go** (sesuai versi di `backend/go.mod`)

---

## 1. Setup Awal (Sekali Saja)

1. **Clone repository & siapkan `.env`:**
   ```bash
   cp .env.example .env
   ```
   Sesuaikan nilai `IMAGE_OWNER` (huruf kecil semua), `IMAGE_NAME`, `DB_USER`, `DB_PASSWORD`, dan `DB_NAME` di `.env`.

2. **Install dependency frontend (untuk memastikan `package-lock.json` sinkron):**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

3. **Login ke GHCR (diperlukan jika ingin pull image private dari GitHub):**
   Gunakan GitHub Personal Access Token (classic) dengan scope `read:packages`.
   ```bash
   echo "<PAT_TOKEN>" | docker login ghcr.io -u <USERNAME_GITHUB> --password-stdin
   ```

---

## 2. Local Development (Hybrid — Rekomendasi Harian)

Jalankan **PostgreSQL di Docker**, lalu jalankan **Backend Go** dan **Frontend Preact** langsung di terminal agar mendapat *hot reload* cepat.

### Terminal 1 — Jalankan Database
```bash
docker compose up -d db
```
*(Gunakan target `db` saja agar container `app` tidak bentrok dengan port `:8080`.)*

### Terminal 2 — Jalankan Backend Go
```bash
cd backend
go run ./cmd/api
```
Backend berjalan di `http://localhost:8080`.

### Terminal 3 — Jalankan Frontend Preact
```bash
cd frontend
npm run dev
```
Buka **`http://localhost:5173`**. Request ke `/api/*` otomatis di-proxy oleh Vite ke `http://127.0.0.1:8080`.

---

## 3. Verifikasi & Docker Build Lokal

### Cek sebelum membuka PR/MR
```bash
# Frontend build check
cd frontend && npm run build && cd ..

# Backend vet & test
cd backend && go vet ./... && go test ./... && cd ..
```

### Build & Jalankan Image Produksi Secara Lokal
- **Dengan test & lint (default):**
  ```bash
  docker build -t cvkita:dev .
  ```
- **Skip test/lint (build cepat untuk uji coba):**
  ```bash
  docker build --build-arg SKIP_TESTS=true -t cvkita:dev .
  ```
- **Jalankan container hasil build:**
  ```bash
  docker run --rm -p 8080:8080 --env-file .env cvkita:dev
  ```

### Pull & Jalankan Image Terbaru dari GHCR
```bash
docker compose pull app
docker compose up -d
```

---

## 4. Alur Git & CI/CD (2 Developer)

1. Buat branch baru dari `main`:
   ```bash
   git checkout main && git pull origin main
   git checkout -b feat/nama-fitur
   ```
2. Kerjakan perubahan, lalu jalankan verifikasi lokal (bagian 3).
3. Push branch dan buka **Pull Request (PR) / Merge Request (MR)** ke `main`:
   - GitHub Actions otomatis menjalankan job **`test`** (tanpa build image agar kuota menit & storage GHCR hemat).
4. Setelah review disetujui dan check **`test`** hijau, lakukan **Squash and merge** ke `main`.
5. Setiap merge ke `main` otomatis menjalankan **`test` → `build & push`** image `:latest` ke GHCR.

---

## 5. Manajemen Data, Upload & Secrets

- **Volume Persisten:**
  - `cvkita_pgdata`: menyimpan data PostgreSQL (`/var/lib/postgresql/data`).
  - `cvkita_uploads`: menyimpan foto kantor/portofolio UMKM dan file CV (`/app/uploads`).
- **Update aplikasi tanpa me-restart DB:**
  ```bash
  docker compose pull app
  docker compose up -d --no-deps app
  ```
- **Jangan** menjalankan `docker compose down -v` di server staging/produksi karena flag `-v` akan menghapus volume database dan file upload.
- **Secrets:** Jangan commit `.env` atau folder `secrets/` ke Git.

---

## 6. Troubleshooting Singkat

| Masalah | Penyebab & Solusi |
| :--- | :--- |
| `npm ci` gagal karena `package-lock.json` tidak ada | Jalankan `cd frontend && npm install` lalu commit `frontend/package-lock.json`. |
| `go mod download` gagal karena versi Go lebih lama | Pastikan versi `FROM golang:...-alpine` di `Dockerfile` dan `go-version` di CI sama atau lebih tinggi dari versi di `backend/go.mod`. |
| `docker pull` gagal (`denied` / `unauthorized`) | Pastikan sudah `docker login ghcr.io` menggunakan PAT dengan scope `read:packages` dan nama `IMAGE_OWNER` huruf kecil semua. |
| Port `8080` sudah dipakai saat `go run` | Hentikan container `app` dengan `docker compose stop app` (cukup biarkan `db` yang jalan). |
| Frontend tidak bisa akses `/api/*` saat dev | Pastikan `server.proxy` untuk `/api` di `frontend/vite.config.ts` mengarah ke `http://127.0.0.1:8080`. |
