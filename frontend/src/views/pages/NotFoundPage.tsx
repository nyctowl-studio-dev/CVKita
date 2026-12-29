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
    <main class="solo-page">
      <div class="solo-box">
        <a href="/" class="brand" onClick={handleHome}>
          CVKita
        </a>
        <h1 class="solo-title">Halaman tidak ditemukan</h1>
        <p class="solo-desc">Alamat {path} tidak tersedia di CVKita.</p>
        <div class="solo-actions">
          <a href="/" class="btn btn-primary" onClick={handleHome}>
            Kembali ke beranda
          </a>
        </div>
      </div>
    </main>
  )
}
