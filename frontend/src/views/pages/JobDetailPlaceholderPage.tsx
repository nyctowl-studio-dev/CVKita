import { useJobDetailController } from '../../controllers/useJobDetailController'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { ArrowLeftIcon, MapPinIcon } from '../components/Icons'

interface JobDetailPlaceholderPageProps {
  slug: string
  onNavigate: (to: string) => void
}

export function JobDetailPlaceholderPage({ slug, onNavigate }: JobDetailPlaceholderPageProps) {
  const { job, connection, retryConnection } = useJobDetailController(slug)

  const handleNav = (to: string) => (event: MouseEvent) => {
    event.preventDefault()
    onNavigate(to)
  }

  return (
    <div class="shell">
      <Header onNavigate={onNavigate} />

      <main class="shell-main detail-page">
        <div class="container">
          <div style={{ marginBottom: '16px' }}>
            <a href="/#indeks" class="btn-link" onClick={handleNav('/#indeks')}>
              <ArrowLeftIcon size={15} />
              <span>Kembali ke indeks lowongan</span>
            </a>
          </div>

          <article class="detail-card">
            {job ? (
              <>
                <div class="status-line" style={{ marginBottom: '12px' }}>
                  <span
                    class={`status-dot ${job.isHiringUrgent ? 'status-dot--accent' : 'status-dot--ink'}`}
                    aria-hidden="true"
                  />
                  <span class="mono-label">
                    {job.isHiringUrgent ? 'SEDANG MEREKRUT' : 'PRATINJAU LOWONGAN'}
                  </span>
                </div>

                <h1 class="masthead-title">{job.title}</h1>
                <p class="job-company" style={{ fontSize: '15px', marginTop: '4px' }}>
                  {job.company}
                </p>

                <div class="job-meta mono-meta" style={{ marginTop: '12px' }}>
                  <span>{job.type}</span>
                  <span aria-hidden="true">·</span>
                  <span class="status-line" style={{ gap: '4px' }}>
                    <MapPinIcon size={12} />
                    <span>{job.location}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{job.salaryRange}</span>
                </div>

                <p class="job-skills" style={{ marginTop: '12px' }}>
                  Keahlian: {job.skills.join(' · ')}
                </p>

                <div class="notice-box" style={{ marginTop: '20px' }}>
                  Ini adalah pratinjau struktur rute <span class="mono-meta">/jobs/{job.slug}</span>.
                  Detail lengkap, komentar lowongan, dan formulir lamaran akan terhubung setelah API
                  lowongan tersedia.
                </div>

                <div class="masthead-actions" style={{ marginTop: 0 }}>
                  <a href="/login" class="btn btn-primary" onClick={handleNav(`/login?next=${encodeURIComponent(`/jobs/${job.slug}`)}`)}>
                    Masuk untuk melamar
                  </a>
                </div>
              </>
            ) : (
              <>
                <span class="mono-label">404</span>
                <h1 class="masthead-title" style={{ marginTop: '6px' }}>
                  Lowongan tidak ditemukan
                </h1>
                <p class="masthead-lead" style={{ marginBottom: '18px' }}>
                  Tautan lowongan ini mungkin sudah ditutup atau belum tersedia.
                </p>
                <a href="/#indeks" class="btn btn-secondary" onClick={handleNav('/#indeks')}>
                  Lihat indeks lowongan
                </a>
              </>
            )}
          </article>
        </div>
      </main>

      <Footer connection={connection} onRetryConnection={retryConnection} />
    </div>
  )
}
