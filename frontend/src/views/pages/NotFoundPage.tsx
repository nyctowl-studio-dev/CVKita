import { ArrowLeftIcon } from '../components/Icons'

interface NotFoundPageProps {
  path: string
  onNavigate: (to: string) => void
}

export function NotFoundPage({ path, onNavigate }: NotFoundPageProps) {
  const handleHome = (event: MouseEvent) => {
    event.preventDefault()
    onNavigate('/')
  }

  return (
    <main class="auth-page">
      <div class="auth-card">
        <span class="mono-label">404</span>
        <h1 class="auth-title">Halaman tidak ditemukan</h1>
        <p class="auth-desc">
          Rute <span class="mono-meta">{path}</span> belum tersedia di aplikasi CVKita.
        </p>
        <div class="auth-actions">
          <a href="/" class="btn btn-primary" onClick={handleHome}>
            <ArrowLeftIcon size={15} />
            <span>Kembali ke beranda</span>
          </a>
        </div>
      </div>
    </main>
  )
}
