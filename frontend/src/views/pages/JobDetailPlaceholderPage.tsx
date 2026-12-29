import { useJobDetailController } from '../../controllers/useJobDetailController'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'

interface JobDetailPlaceholderPageProps {
  slug: string
  onNavigate: (to: string) => void
}

export function JobDetailPlaceholderPage({ slug, onNavigate }: JobDetailPlaceholderPageProps) {
  const { job } = useJobDetailController(slug)

  const handleClick = (to: string) => (event: MouseEvent) => {
    event.preventDefault()
    onNavigate(to)
  }

  return (
    <div class="shell">
      <Header onNavigate={onNavigate} />

      <main class="shell-main">
        <section class="section section--hero">
          <div class="container">
            {job ? (
              <>
                <h1 class="page-title">{job.title}</h1>
                <p class="body-text" style={{ marginTop: '12px' }}>
                  {job.company}
                </p>
              </>
            ) : (
              <div class="state-block">
                <h1 class="page-title">Loker tidak ditemukan</h1>
                <p class="state-desc">
                  Detail lowongan belum tersedia atau tautan sudah tidak aktif.
                </p>
                <div class="state-action">
                  <a href="/jobs" class="btn btn-secondary" onClick={handleClick('/jobs')}>
                    Kembali ke daftar loker
                  </a>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  )
}
