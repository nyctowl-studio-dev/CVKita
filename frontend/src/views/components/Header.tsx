interface HeaderProps {
  onNavigate: (to: string) => void
}

export function Header({ onNavigate }: HeaderProps) {
  const handleLinkClick = (to: string) => (event: MouseEvent) => {
    event.preventDefault()
    onNavigate(to)
  }

  return (
    <header class="site-header">
      <div class="container header-inner">
        <div class="header-left">
          <a href="/" class="brand" onClick={handleLinkClick('/')}>
            <span class="brand-mark" aria-hidden="true" />
            <span>CVKita</span>
          </a>

          <nav class="header-nav" aria-label="Navigasi utama">
            <a href="/#indeks" onClick={handleLinkClick('/#indeks')}>
              Indeks loker
            </a>
            <a href="/#tentang" onClick={handleLinkClick('/#tentang')}>
              Prinsip
            </a>
            <a href="/#cara-kerja" onClick={handleLinkClick('/#cara-kerja')}>
              Cara kerja
            </a>
          </nav>
        </div>

        <div class="header-actions">
          <a href="/login" class="btn btn-ghost" onClick={handleLinkClick('/login')}>
            Masuk
          </a>
          <a href="/register" class="btn btn-primary" onClick={handleLinkClick('/register')}>
            Daftar
          </a>
        </div>
      </div>
    </header>
  )
}
