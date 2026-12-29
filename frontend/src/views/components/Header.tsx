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
        <a href="/" class="brand" onClick={handleLinkClick('/')}>
          <span class="brand-mark" aria-hidden="true">
            C
          </span>
          <span>CVKita</span>
        </a>

        <nav class="header-nav" aria-label="Navigasi utama">
          <a href="/#keunggulan" onClick={handleLinkClick('/#keunggulan')}>
            Keunggulan
          </a>
          <a href="/#loker" onClick={handleLinkClick('/#loker')}>
            Lowongan
          </a>
          <a href="/#cara-kerja" onClick={handleLinkClick('/#cara-kerja')}>
            Cara kerja
          </a>
        </nav>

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
