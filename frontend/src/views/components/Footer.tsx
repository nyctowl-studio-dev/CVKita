interface FooterProps {
  onNavigate: (to: string) => void
}

export function Footer({ onNavigate }: FooterProps) {
  const handleClick = (to: string) => (event: MouseEvent) => {
    event.preventDefault()
    onNavigate(to)
  }

  return (
    <footer class="site-footer">
      <div class="container footer-inner">
        <a href="/" class="brand" onClick={handleClick('/')}>
          CVKita
        </a>

        <nav class="footer-links" aria-label="Navigasi footer">
          <a href="/jobs" class="header-link" onClick={handleClick('/jobs')}>
            Loker
          </a>
          <a href="/#cara-kerja" class="header-link" onClick={handleClick('/#cara-kerja')}>
            Cara kerja
          </a>
          <a href="/login" class="header-link" onClick={handleClick('/login')}>
            Masuk
          </a>
          <a href="/register" class="header-link" onClick={handleClick('/register')}>
            Daftar
          </a>
        </nav>
      </div>
    </footer>
  )
}
