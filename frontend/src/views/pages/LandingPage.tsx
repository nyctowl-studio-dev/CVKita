import { useLandingController } from '../../controllers/useLandingController'
import { ExampleProfileCard } from '../components/ExampleProfileCard'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { JobRow } from '../components/JobRow'

interface LandingPageProps {
  onNavigate: (to: string) => void
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const {
    sampleProfile,
    audienceTab,
    selectTab,
    handleTabKeyDown,
    activeSteps,
    latestJobs,
    jobsState,
  } = useLandingController()

  const handleClick = (to: string) => (event: MouseEvent) => {
    event.preventDefault()
    onNavigate(to)
  }

  return (
    <div class="shell">
      <Header onNavigate={onNavigate} />

      <main class="shell-main">
        {/* A. Hero + B. Contoh CV */}
        <section class="section section--hero" aria-labelledby="hero-title">
          <div class="container hero-grid">
            <div>
              <h1 id="hero-title" class="hero-title">
                Kerja Anda tercatat, bukan sekadar ditulis.
              </h1>
              <p class="hero-subtitle">
                Lamar kerja di UMKM, lalu kumpulkan riwayat dan ulasan dari tempat Anda bekerja.
              </p>
              <div class="hero-actions">
                <a href="/register" class="btn btn-primary" onClick={handleClick('/register')}>
                  Buat profil
                </a>
                <a href="/jobs" class="btn btn-secondary" onClick={handleClick('/jobs')}>
                  Lihat loker
                </a>
              </div>
            </div>

            <ExampleProfileCard profile={sampleProfile} />
          </div>
        </section>

        {/* C. Cara kerja */}
        <section
          id="cara-kerja"
          class="section section--bordered"
          aria-labelledby="cara-kerja-title"
        >
          <div class="container">
            <div class="section-head">
              <h2 id="cara-kerja-title" class="section-title">
                Cara kerja
              </h2>

              <div
                class="tabs"
                role="tablist"
                aria-label="Pilih peran"
                onKeyDown={handleTabKeyDown}
              >
                <button
                  type="button"
                  role="tab"
                  class="tab-btn"
                  id="tab-pelamar"
                  aria-selected={audienceTab === 'applicant'}
                  aria-controls="panel-cara-kerja"
                  tabIndex={audienceTab === 'applicant' ? 0 : -1}
                  onClick={() => selectTab('applicant')}
                >
                  Pelamar
                </button>
                <button
                  type="button"
                  role="tab"
                  class="tab-btn"
                  id="tab-umkm"
                  aria-selected={audienceTab === 'company'}
                  aria-controls="panel-cara-kerja"
                  tabIndex={audienceTab === 'company' ? 0 : -1}
                  onClick={() => selectTab('company')}
                >
                  UMKM
                </button>
              </div>
            </div>

            <div
              id="panel-cara-kerja"
              role="tabpanel"
              aria-labelledby={audienceTab === 'applicant' ? 'tab-pelamar' : 'tab-umkm'}
            >
              <ol class="steps-list">
                {activeSteps.map((step) => (
                  <li key={`${audienceTab}-${step.number}`} class="step-row">
                    <span class="step-number">{step.number}</span>
                    <div>
                      <h3 class="item-title">{step.title}</h3>
                      <p class="step-desc">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* D. Loker terbaru */}
        <section class="section section--bordered" aria-labelledby="loker-terbaru-title">
          <div class="container">
            <div class="jobs-header">
              <h2 id="loker-terbaru-title" class="section-title">
                Loker terbaru
              </h2>
            </div>

            {jobsState === 'loading' && (
              <div class="state-block" role="status">
                <h3 class="state-title">Memuat loker terbaru</h3>
                <p class="state-desc">Mohon tunggu sebentar.</p>
              </div>
            )}

            {jobsState === 'error' && (
              <div class="state-block" role="alert">
                <h3 class="state-title state-title--danger">Gagal memuat loker</h3>
                <p class="state-desc">Silakan muat ulang halaman beberapa saat lagi.</p>
              </div>
            )}

            {jobsState === 'empty' && (
              <div class="state-block">
                <h3 class="state-title">Belum ada loker tersedia</h3>
                <p class="state-desc">
                  Lowongan publik akan ditampilkan di sini setelah daftar loker tersedia dari server.
                </p>
                <div class="state-action">
                  <a href="/jobs" class="btn btn-secondary" onClick={handleClick('/jobs')}>
                    Semua loker
                  </a>
                </div>
              </div>
            )}

            {jobsState === 'ready' && latestJobs.length > 0 && (
              <>
                <div class="job-list">
                  {latestJobs.slice(0, 3).map((job) => (
                    <JobRow
                      key={job.slug}
                      job={job}
                      onOpenJob={(slug) => onNavigate(`/jobs/${encodeURIComponent(slug)}`)}
                    />
                  ))}
                </div>
                <div class="jobs-more">
                  <a href="/jobs" class="text-link" onClick={handleClick('/jobs')}>
                    Semua loker
                  </a>
                </div>
              </>
            )}
          </div>
        </section>

        {/* E. Penutup */}
        <section class="section section--bordered" aria-labelledby="penutup-title">
          <div class="container">
            <h2 id="penutup-title" class="section-title">
              Mulai dari satu profil.
            </h2>
            <div class="closing-actions">
              <a href="/register" class="btn btn-primary" onClick={handleClick('/register')}>
                Daftar
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  )
}
