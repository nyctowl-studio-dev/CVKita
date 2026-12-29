# CVKita Frontend Design

Dokumen ini aturan wajib untuk agent yang menulis UI. Jika sesuatu tidak diatur di sini, pilih yang paling sederhana. Jangan menambah dekorasi, halaman, fitur, atau dependensi sendiri.

## 1. Produk

- CVKita menghubungkan pelamar (semua kalangan) dengan UMKM di Indonesia.
- Pembeda: riwayat diterima kerja yang tercatat, ulasan 1–5, komentar di CV dan loker.
- Stack: Preact + Tailwind CSS. Ikon: lucide, stroke 1.5. Light mode saja.
- Bahasa UI: Indonesia, sapaan "Anda", huruf kalimat (sentence case).

## 2. Token

```css
:root {
  --bg: #FFFFFF;
  --bg-subtle: #F4F5F4;
  --ink: #1A1A1A;
  --ink-secondary: #5C5C5C;
  --border: #E2E4E2;
  --border-control: #868A87;
  --accent: #1B2A4A;
  --accent-hover: #111C33;
  --gold: #C9962C;
  --danger: #9B2C2C;
}
body { background: var(--bg); color: var(--ink); font-family: "Schibsted Grotesk", system-ui, sans-serif; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
```

- Warna hanya dari token. Di Tailwind pakai `bg-[var(--accent)]` atau daftarkan di theme.
- `--accent` untuk tombol utama, tautan, dan teks status.
- `--gold` hanya untuk garis bawah tab aktif, tombol di blok navy (teks tombol `--ink`), dan border hover elemen berlatar navy. Jangan untuk teks atau garis fokus di latar putih.
- Di blok navy: teks putih, garis fokus `--gold`.
- `--border-control` untuk garis input dan tombol sekunder.
- `--danger` hanya untuk error, hapus, dan blokir.

## 3. Tipografi

Satu keluarga: **Schibsted Grotesk** (Google Fonts, 400, 500, 700, 800).

| Peran | Berat | Desktop / mobile | Line-height |
| --- | --- | --- | --- |
| Judul hero | 800 | 56 / 36px | 1.1 |
| Judul halaman | 700 | 32 / 28px | 1.2 |
| Judul bagian | 700 | 24 / 22px | 1.3 |
| Judul item | 700 | 18 / 18px | 1.4 |
| Isi | 400 | 16px | 1.6 |
| Label, meta | 500 | 14px | 1.4 |

Angka gaji dan rating memakai `tabular-nums`. Tidak ada font mono, teks kapital semua, atau label kecil di atas judul.

## 4. Layout

- Container maks. 1120px, padding samping 24px (mobile 16px).
- Spasi kelipatan 4px. Antar bagian: 96px (mobile 64px).
- Breakpoint utama 768px. Harus rapi di 360px.
- Rata kiri. Teks paragraf maks. 65 karakter per baris.
- Radius 6px. `rounded-full` hanya untuk avatar.
- Pisahkan daftar dengan garis 1px. Kartu hanya untuk contoh CV, tanpa bayangan.

## 5. Landing page `/`

Urutan bagian tetap. Tidak ada sidebar.

**Header:** logo CVKita, "Loker", "Cara kerja", "Masuk", tombol "Daftar". Mobile: logo, "Masuk", "Daftar".

**A. Hero** (desktop 2 kolom 7:5, mobile 1 kolom)
- Judul: "Kerja Anda tercatat, bukan sekadar ditulis."
- Subjudul: "Lamar kerja di UMKM, lalu kumpulkan riwayat dan ulasan dari tempat Anda bekerja."
- Tombol utama "Buat profil" ke `/register`. Tombol sekunder "Lihat loker" ke `/jobs`.

**B. Contoh CV** (kolom kanan hero; mobile di bawah tombol)
- Berlabel jelas "Contoh profil".
- Isi: nama, kota, status "Terbuka untuk kerja", 2 riwayat kerja (posisi, UMKM, periode, rating), 1 komentar pemilik usaha, keahlian dipisah koma.
- Data contoh statis dan realistis. Jangan tampilkan sebagai pengguna asli.
- Ini satu-satunya elemen visual menonjol di halaman.

**C. Cara kerja** (`id="cara-kerja"`)
- Tab "Pelamar" dan "UMKM", masing-masing 3 langkah bernomor.
- Pelamar: buat profil; lamar loker; kumpulkan ulasan.
- UMKM: buat profil usaha; pasang loker; catat yang diterima dan beri ulasan.

**D. Loker terbaru**
- Maks. 3 baris, lalu tautan "Semua loker".
- Endpoint publik: konfirmasi ke backend. Jangan mengarang endpoint atau data loker.

**E. Penutup**
- Blok berlatar `--accent` selebar halaman.
- Judul "Mulai dari satu profil." (putih) dan tombol "Daftar" berlatar `--gold`.

**Footer:** nama produk dan tautan yang halamannya sudah ada.

Dilarang: statistik atau testimoni karangan, logo mitra palsu, label "MVP", status server.

## 6. Komponen

| Komponen | Aturan |
| --- | --- |
| Button | primary, secondary (outline), danger; tinggi 44px; state hover, fokus, loading, disabled |
| Field | label selalu tampil; error di bawah field, terhubung via `aria-describedby` |
| Tombol Google | ikuti branding Google, logo G resmi, teks "Lanjutkan dengan Google" |
| Status | teks saja, 14px 500, warna `--accent`: "Sedang merekrut" atau "Terbuka untuk kerja"; tanpa titik, ikon, atau latar |
| Baris loker | posisi, UMKM, tipe, lokasi, gaji, tanggal; seluruh baris bisa diklik |
| Rating | angka + skala, contoh "4,8 dari 5" |
| Tab | bisa dipakai keyboard, `aria-selected`; tab aktif bergaris bawah 2px `--gold` |

Nama aksi konsisten di seluruh alur.

## 7. Rute dan akses

| Rute | Halaman | Akses |
| --- | --- | --- |
| `/` | Landing | Publik |
| `/jobs` | Daftar loker, filter tipe: Semua, Penuh waktu, Paruh waktu, Shift, Harian | Publik |
| `/in/{slug}`, `/company/{slug}`, `/jobs/{slug}` | Profil dan loker | Publik |
| `/login`, `/register` | Masuk, daftar (1 kolom 400px, tanpa navigasi) | Tamu |
| `/forgot-password`, `/reset-password`, `/verify-email` | Pemulihan, verifikasi | Tamu / login |
| `/onboarding` | Pilih peran dan slug | Login tanpa peran |
| `/dashboard` | Daftar pelamar/UMKM | Login |
| `/notifications`, `/settings` | Notifikasi, akun | Login |
| `/admin` | Verifikasi, moderasi, blokir | Admin |

## 8. Auth

- Google: navigasi penuh ke `GET /api/v1/auth/google`, bukan fetch.
- Akun CVKita: `POST /api/v1/auth/login` `{email, password}`.
- Sesi cookie HttpOnly. Jangan simpan token di localStorage.
- Saat aplikasi dimuat: `GET /api/v1/me` → `{id, email, role, slug, emailVerified}`.
- 401 → `/login?next=...`; `role = null` → `/onboarding`; peran salah → 403.
- Di halaman publik, 401 berarti tamu: jangan redirect.
- `next` hanya path internal: diawali `/`, bukan `//`, tanpa backslash.
- Guard hanya kenyamanan UI. Otorisasi ada di backend.

## 9. State dan pesan

- Setiap halaman berdata punya state loading, kosong, error, sukses.
- Login gagal: "Email atau kata sandi salah."
- Akun diblokir: "Akun ini dinonaktifkan."
- Lupa sandi: "Jika email terdaftar, tautan sudah dikirim."
- Kosong: judul pendek, satu kalimat bantuan, satu aksi.

## 10. Larangan

Ungu/indigo, krem, terracotta, gradasi, glassmorphism, neon, `rounded-2xl`, pill badge berderet, titik status (bulatan di depan teks), ikon Sparkles/Rocket, emoji, panah `→` di teks tombol, pemisah `·`, animasi masuk saat scroll, hover membesar, "John Doe"/"Acme".

## 11. Selesai jika

- [ ] Hanya token dan font di atas.
- [ ] Rapi di 360px, 768px, 1280px.
- [ ] Bisa dipakai penuh dengan keyboard, fokus terlihat.
- [ ] Semua state tersedia.
- [ ] Tidak ada item dari daftar larangan.
