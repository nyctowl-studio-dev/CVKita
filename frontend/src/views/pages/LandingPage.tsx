import { useLandingController } from '../../controllers/useLandingController'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { ArrowRightIcon, RefreshIcon } from '../components/Icons'
import { JobRow } from '../components/JobRow'

interface LandingPageProps {
  onNavigate: (to: string) => void
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const {
    connection,
    retryConnection,
    highlights,
    jobTypeFilters,
    selectedJobType,
    selectJobType,
    resetJobFilter,
    jobsState,
    filteredJobs,
    totalJobsCount,
    audienceTab,
    setAudienceTab,
    activeSteps,
  } = useLandingController()

  const handleNav = (to: string) => (event: MouseEvent) => {
    event.preventDefault()
    onNavigate(to)
  }

  return (
    <div class="shell">
      <Header onNavigate={onNavigate} />

      <main class="shell-main">
        {/* Hero */}
        <section class="hero" aria-labelledby="hero-heading">
          <div class="container hero-grid">
            <div>
              <div class="hero-eyebrow status-line">
                <span class="status-dot status-dot--signal" aria-hidden="true" />
                <span class="mono-label">TERBUKA UNTUK PELAMAR &amp; UMKM</span>
              </div>

              <h1 id="hero-heading" class="hero-title">
                Rekrutmen UMKM yang jelas, tenang, dan bisa dipercaya.
              </h1>

              <p class="hero-lead">
                CVKita mempertemukan pelamar kerja dan pelaku UMKM dengan riwayat diterima kerja
                yang transparan, sistem rating berbasis pengalaman, serta diskusi langsung pada CV
                dan lowongan.
              </p>

              <div class="hero-actions">
                <a href="/register" class="btn btn-primary" onClick={handleNav('/register')}>
                  <span>Buat akun gratis</span>
                  <ArrowRightIcon size={16} />
                </a>
                <a href="/#loker" class="btn btn-secondary" onClick={handleNav('/#loker')}>
                  Jelajahi lowongan
                </a>
              </div>
            </div>

            <aside class="hero-summary" aria-label="Ringkasan platform">
              <div class="mono-label">RINGKASAN MVP</div>
              <div class="summary-row">
                <span class="summary-label">Status pelamar</span>
                <span class="summary-value">OPEN TO WORK</span>
              </div>
              <div class="summary-row">
                <span class="summary-label">Pelacakan rekrutmen</span>
                <span class="summary-value">Global &amp; per UMKM</span>
              </div>
              <div class="summary-row">
                <span class="summary-label">Sistem ulasan</span>
                <span class="summary-value">Skala 1 – 5</span>
              </div>
              <div class="summary-row">
                <span class="summary-label">Koneksi server</span>
                <span class="summary-value">
                  {connection.status === 'loading' && 'Memeriksa...'}
                  {connection.status === 'connected' && 'Terhubung'}
                  {connection.status === 'error' && 'Terputus'}
                </span>
              </div>
            </aside>
          </div>
        </section>

        {/* Highlights */}
        <section id="keunggulan" class="section" aria-labelledby="keunggulan-heading">
          <div class="container">
            <div class="section-header">
              <span class="mono-label">DIRANCANG UNTUK KREDIBILITAS</span>
              <h2 id="keunggulan-heading" class="section-title">
                Informasi penting di depan, tanpa keramaian yang tidak perlu.
              </h2>
              <p class="section-subtitle">
                Setiap fitur difokuskan agar pelamar tahu kejelasan proses lamaran dan UMKM bisa
                menemukan kandidat berdasarkan rekam jejak nyata.
              </p>
            </div>

            <div class="highlights-grid">
              {highlights.map((item) => (
                <article key={item.id} class="highlight-item">
                  <span class="mono-label">{item.code}</span>
                  <h3 class="highlight-title">{item.title}</h3>
                  <p class="highlight-desc">{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Sample job listings with 4 states */}
        <section id="loker" class="section section--subtle" aria-labelledby="loker-heading">
          <div class="container">
            <div class="section-header section-header--split">
              <div>
                <span class="mono-label">CONTOH LOWONGAN TERBARU</span>
                <h2 id="loker-heading" class="section-title" style={{ marginTop: '8px' }}>
                  Lowongan pilihan dari UMKM
                </h2>
                <p class="section-subtitle" style={{ marginTop: '6px' }}>
                  Data pratinjau untuk melihat format daftar loker CVKita. Saring berdasarkan tipe
                  kerja di bawah.
                </p>
              </div>
              <span class="mono-meta">
                Menampilkan {filteredJobs.length} dari {totalJobsCount} posisi
              </span>
            </div>

            <div class="filter-bar" role="group" aria-label="Filter tipe pekerjaan">
              {jobTypeFilters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  class="filter-btn"
                  aria-pressed={selectedJobType === filter}
                  onClick={() => selectJobType(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>

            <div class="list-frame">
              {jobsState === 'loading' && (
                <div class="state-panel" role="status">
                  <h3 class="state-title">Memuat daftar lowongan</h3>
                  <p class="state-desc">Mohon tunggu sebentar, sedang mengambil data terbaru.</p>
                </div>
              )}

              {jobsState === 'error' && (
                <div class="state-panel" role="alert">
                  <h3 class="state-title state-error">Gagal memuat lowongan</h3>
                  <p class="state-desc">Terjadi kendala saat menyiapkan daftar lowongan.</p>
                  <button type="button" class="btn btn-secondary" onClick={resetJobFilter}>
                    <RefreshIcon size={15} />
                    <span>Muat ulang</span>
                  </button>
                </div>
              )}

              {jobsState === 'ready' && filteredJobs.length === 0 && (
                <div class="state-panel">
                  <h3 class="state-title">Belum ada lowongan pada tipe ini</h3>
                  <p class="state-desc">
                    Coba pilih tipe kerja lain atau tampilkan kembali seluruh lowongan yang
                    tersedia.
                  </p>
                  <button type="button" class="btn btn-secondary" onClick={resetJobFilter}>
                    Tampilkan semua lowongan
                  </button>
                </div>
              )}

              {jobsState === 'ready' &&
                filteredJobs.map((job) => (
                  <JobRow
                    key={job.slug}
                    job={job}
                    onOpenJob={(slug) => onNavigate(`/jobs/${encodeURIComponent(slug)}`)}
                  />
                ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="cara-kerja" class="section" aria-labelledby="cara-kerja-heading">
          <div class="container">
            <div class="section-header section-header--split">
              <div>
                <span class="mono-label">CARA KERJA</span>
                <h2 id="cara-kerja-heading" class="section-title" style={{ marginTop: '8px' }}>
                  Tiga langkah sederhana
                </h2>
              </div>

              <div class="tablist" role="tablist" aria-label="Pilih alur pengguna">
                <button
                  type="button"
                  role="tab"
                  class="tab-btn"
                  id="tab-applicant"
                  aria-selected={audienceTab === 'applicant'}
                  aria-controls="panel-steps"
                  onClick={() => setAudienceTab('applicant')}
                >
                  Untuk Pelamar
                </button>
                <button
                  type="button"
                  role="tab"
                  class="tab-btn"
                  id="tab-company"
                  aria-selected={audienceTab === 'company'}
                  aria-controls="panel-steps"
                  onClick={() => setAudienceTab('company')}
                >
                  Untuk UMKM
                </button>
              </div>
            </div>

            <div
              id="panel-steps"
              role="tabpanel"
              aria-labelledby={audienceTab === 'applicant' ? 'tab-applicant' : 'tab-company'}
            >
              <ol class="steps-list">
                {activeSteps.map((step) => (
                  <li key={`${audienceTab}-${step.number}`} class="step-item">
                    <span class="mono-label" style={{ paddingTop: '4px' }}>
                      {step.number}
                    </span>
                    <div>
                      <h3 class="step-title">{step.title}</h3>
                      <p class="step-desc">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section class="section section--subtle" aria-labelledby="cta-heading">
          <div class="container cta-band">
            <div>
              <h2 id="cta-heading" class="section-title">
                Siap mulai terhubung di CVKita?
              </h2>
              <p class="section-subtitle" style={{ marginTop: '6px' }}>
                Daftar sebagai pelamar untuk membangun rekam jejak, atau sebagai UMKM untuk membuka
                lowongan pertama Anda.
              </p>
            </div>
            <div class="hero-actions" style={{ marginTop: 0 }}>
              <a href="/register" class="btn btn-primary" onClick={handleNav('/register')}>
                Daftar sekarang
              </a>
              <a href="/login" class="btn btn-secondary" onClick={handleNav('/login')}>
                Masuk
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer connection={connection} onRetryConnection={retryConnection} />
    </div>
  )
}
