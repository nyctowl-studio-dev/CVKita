interface HeaderProps {
  onNavigate: (to: string) => void
}

export function Header({ onNavigate }: HeaderProps) {
  const handleClick = (to: string) => (event: MouseEvent) => {
    event.preventDefault()
    onNavigate(to)
  }

  return (
    <header class="site-header">
      <div class="container header-inner">
        <a href="/" class="brand" onClick={handleClick('/')}>
          CVKita
        </a>

        <nav class="header-nav" aria-label="Navigasi utama">
          <a href="/jobs" class="header-link header-link--desktop" onClick={handleClick('/jobs')}>
            Loker
          </a>
          <a
            href="/#cara-kerja"
            class="header-link header-link--desktop"
            onClick={handleClick('/#cara-kerja')}
          >
            Cara kerja
          </a>
          <a href="/login" class="header-link" onClick={handleClick('/login')}>
            Masuk
          </a>
          <a
            href="/register"
            class="btn btn-primary header-btn"
            onClick={handleClick('/register')}
          >
            Daftar
          </a>
        </nav>
      </div>
    </header>
  )
}
