# CVKita — Frontend Design

Stack: Preact + Tailwind CSS. Arah: *editorial social*: tenang, kredibel, buatan manusia. Light mode saja untuk MVP.

## 1. Token warna

```css
:root {
  --bg-canvas:#F7F5F0; --bg-surface:#FFFFFF; --bg-subtle:#EFECE5;
  --ink-primary:#1C1B18; --ink-secondary:#4D4942; --ink-muted:#6E695F;
  --border-hairline:#E3DFD7; --border-strong:#C9C3B8;
  --accent-primary:#1F4E3D; --accent-primary-hover:#173B2E; --accent-primary-soft:#E8EFEA;
  --signal-highlight:#B85A3A; --signal-soft:#F6ECE8;
  --danger:#9B2C2C;
}
:focus-visible { outline:2px solid var(--accent-primary); outline-offset:2px; }
```

- Aksen maksimal sekitar 10% layar. Tanpa gradasi.
- `--signal-highlight` hanya untuk titik "sedang merekrut" atau pin, bukan teks kecil.
- `--danger` hanya untuk error dan aksi hapus/blokir.

## 2. Tipografi

| Peran | Font | Ukuran |
| --- | --- | --- |
| Judul | Newsreader 500–600 | 24–32px |
| UI dan isi | Plus Jakarta Sans 400–600 | 15–16px, line-height 1.6 |
| Gaji, tanggal, label | IBM Plex Mono, tabular-nums | 12px |

## 3. Layout

- Desktop: rail kiri 220px, kolom utama maks. 680px, rail kanan 280px (opsional).
- Di bawah 768px: satu kolom, navigasi bawah.
- Halaman auth: satu kolom maks. 400px, tanpa navigasi.
- Daftar dipisah garis 1px, bukan kartu bertumpuk. Maks. 1 lapis bingkai.
- Radius 4–6px. `rounded-full` hanya untuk avatar dan titik status.

## 4. Komponen

| Komponen | Aturan |
| --- | --- |
| Button | primary (pine), secondary (outline), danger; tinggi 40px; state loading dan disabled |
| Field | label selalu tampil, pesan error di bawah field |
| Tombol Google | ikuti panduan branding Google (logo G resmi), teks "Lanjutkan dengan Google" |
| Status | titik 6px + label mono (`OPEN TO WORK`), bukan pill warna-warni |
| Baris loker | posisi, perusahaan, tipe · lokasi, aksi "Lihat loker" |
| Skill | teks dipisah `·` |

## 5. Rute dan akses

| Rute | Halaman | Akses |
| --- | --- | --- |
| `/login`, `/register` | Masuk, daftar | Tamu |
| `/forgot-password`, `/reset-password`, `/verify-email` | Pemulihan dan verifikasi | Tamu / login |
| `/onboarding` | Pilih peran dan slug | Login tanpa peran |
| `/in/{slug}`, `/company/{slug}`, `/jobs/{slug}` | Profil dan loker | Publik |
| `/dashboard` | Daftar pelamar/UMKM | Login |
| `/notifications`, `/settings` | Notifikasi, akun | Login |
| `/admin` | Verifikasi, moderasi, blokir | Admin |

## 6. Auth di frontend

- Tombol Google: navigasi penuh ke `GET /api/v1/auth/google` (bukan fetch). Backend yang mengurus OAuth.
- Login CVKita: `POST /api/v1/auth/login` `{email, password}`.
- Sesi: cookie HttpOnly. Jangan simpan token di localStorage.
- Saat aplikasi dimuat: `GET /api/v1/me` → `{id, email, role, slug, emailVerified}`.
- Guard: 401 → `/login?next=...`; `role = null` → `/onboarding`; peran salah → halaman 403.
- `next` hanya boleh path internal (diawali `/`, bukan `//`).
- Guard hanya kenyamanan UI. Otorisasi sebenarnya ada di backend.

## 7. State dan pesan

- Setiap halaman punya state loading, kosong, error, dan sukses.
- Login gagal: "Email atau kata sandi salah." (jangan bocorkan email mana yang terdaftar).
- Akun diblokir: "Akun ini dinonaktifkan."
- Lupa sandi: selalu "Jika email terdaftar, tautan sudah dikirim."
- Kosong: judul pendek, satu kalimat bantuan, satu aksi.

## 8. Larangan

Ungu/indigo default, gradasi, glassmorphism, neon, `rounded-2xl`, tembok pill badge, ikon Sparkles/Rocket, emoji di UI, hover membesar, data contoh "John Doe"/"Acme".

## 9. Checklist sebelum merge

- [ ] Warna hanya dari token.
- [ ] Bisa dipakai penuh dengan keyboard, fokus terlihat.
- [ ] Rapi di lebar 360px.
- [ ] Empat state tersedia.
- [ ] Ikon `lucide`, stroke 1.5.
