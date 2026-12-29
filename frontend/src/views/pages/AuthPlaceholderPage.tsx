interface AuthPlaceholderPageProps {
  mode: 'login' | 'register'
  nextPath?: string | null
  onNavigate: (to: string) => void
}

export function AuthPlaceholderPage({ mode, nextPath, onNavigate }: AuthPlaceholderPageProps) {
  const isLogin = mode === 'login'

  const handleClick = (to: string) => (event: MouseEvent) => {
    event.preventDefault()
    onNavigate(to)
  }

  return (
    <main class="solo-page">
      <div class="solo-box">
        <a href="/" class="brand" onClick={handleClick('/')}>
          CVKita
        </a>

        <h1 class="solo-title">{isLogin ? 'Masuk ke CVKita' : 'Buat profil baru'}</h1>
        <p class="solo-desc">
          {isLogin
            ? 'Kelola lamaran, riwayat kerja, atau loker UMKM Anda.'
            : 'Daftar sebagai pelamar atau UMKM dalam satu langkah.'}
        </p>

        <div class="solo-note" role="status">
          Formulir masuk dan daftar akan aktif setelah layanan autentikasi siap digunakan.
          {nextPath && <div style={{ marginTop: '8px' }}>Tujuan berikutnya: {nextPath}</div>}
        </div>

        <div class="solo-actions">
          <a
            href={isLogin ? '/register' : '/login'}
            class="btn btn-primary"
            onClick={handleClick(isLogin ? '/register' : '/login')}
          >
            {isLogin ? 'Buat profil baru' : 'Sudah punya akun? Masuk'}
          </a>
          <a href="/" class="btn btn-secondary" onClick={handleClick('/')}>
            Kembali ke beranda
          </a>
        </div>
      </div>
    </main>
  )
}
