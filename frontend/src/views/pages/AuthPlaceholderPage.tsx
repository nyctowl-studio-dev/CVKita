import { ArrowLeftIcon } from '../components/Icons'

interface AuthPlaceholderPageProps {
  mode: 'login' | 'register'
  nextPath?: string | null
  onNavigate: (to: string) => void
}

export function AuthPlaceholderPage({ mode, nextPath, onNavigate }: AuthPlaceholderPageProps) {
  const isLogin = mode === 'login'

  const handleNav = (to: string) => (event: MouseEvent) => {
    event.preventDefault()
    onNavigate(to)
  }

  return (
    <main class="auth-page">
      <div class="auth-card">
        <a href="/" class="brand" onClick={handleNav('/')}>
          <span class="brand-mark" aria-hidden="true">
            C
          </span>
          <span>CVKita</span>
        </a>

        <h1 class="auth-title">{isLogin ? 'Masuk ke CVKita' : 'Daftar akun baru'}</h1>
        <p class="auth-desc">
          {isLogin
            ? 'Kelola lamaran, profil CV, atau lowongan UMKM Anda dari satu tempat.'
            : 'Pilih peran sebagai Pelamar atau UMKM setelah akun Anda siap.'}
        </p>

        <div class="notice-box" role="status">
          Halaman autentikasi sedang disiapkan. Endpoint backend{' '}
          <span class="mono-meta">/api/v1/auth</span> belum aktif pada tahap ini.
          {nextPath && (
            <div class="mono-meta" style={{ marginTop: '6px' }}>
              Tujuan berikutnya: {nextPath}
            </div>
          )}
        </div>

        <div class="auth-actions">
          <a
            href={isLogin ? '/register' : '/login'}
            class="btn btn-primary"
            onClick={handleNav(isLogin ? '/register' : '/login')}
          >
            {isLogin ? 'Ke halaman daftar' : 'Ke halaman masuk'}
          </a>
          <a href="/" class="btn btn-secondary" onClick={handleNav('/')}>
            <ArrowLeftIcon size={15} />
            <span>Kembali ke beranda</span>
          </a>
        </div>
      </div>
    </main>
  )
}
