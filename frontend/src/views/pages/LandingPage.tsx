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
        <div class="container index-layout">
          {/* Left rail (220px desktop): filters & live index metadata */}
          <aside class="left-rail" aria-label="Filter dan ringkasan indeks">
            <section class="rail-section">
              <div class="mono-label">TIPE KERJA</div>
              <div class="filter-list" role="group" aria-label="Filter tipe pekerjaan">
                {jobTypeFilters.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    class="filter-btn"
                    aria-pressed={selectedJobType === filter}
                    onClick={() => selectJobType(filter)}
                  >
                    <span>{filter}</span>
                    {filter === 'Semua' && <span class="mono-meta">{totalJobsCount}</span>}
                  </button>
                ))}
              </div>
            </section>

            <section class="rail-section">
              <div class="mono-label">RINGKASAN INDEKS</div>
              <dl class="meta-kv">
                <div class="meta-kv-row">
                  <dt>Pratinjau loker</dt>
                  <dd>{totalJobsCount}</dd>
                </div>
                <div class="meta-kv-row">
                  <dt>Pelacakan</dt>
                  <dd>Global / UMKM</dd>
                </div>
                <div class="meta-kv-row">
                  <dt>Rating</dt>
                  <dd>1–5</dd>
                </div>
                <div class="meta-kv-row">
                  <dt>Server</dt>
                  <dd>
                    {connection.status === 'loading' && 'Cek...'}
                    {connection.status === 'connected' && 'Aktif'}
                    {connection.status === 'error' && 'Terputus'}
                  </dd>
                </div>
              </dl>
            </section>
          </aside>

          {/* Main column (max 680px desktop): sharp masthead + hairline job index */}
          <div class="main-column">
            <section class="index-masthead" aria-labelledby="masthead-heading">
              <div class="masthead-eyebrow">
                <span class="status-line">
                  <span class="status-dot status-dot--accent" aria-hidden="true" />
                  <span class="mono-label">INDEKS LOWONGAN UMKM</span>
                </span>
                <span class="mono-meta">OPEN TO WORK · MVP</span>
              </div>

              <h1 id="masthead-heading" class="masthead-title">
                Papan lowongan dan rekam jejak kerja UMKM.
              </h1>
              <p class="masthead-lead">
                CVKita menghubungkan pelamar dan UMKM lewat riwayat diterima kerja yang tercatat,
                ulasan skala 1–5, dan komentar langsung di tiap CV maupun loker.
              </p>

              <div class="masthead-actions">
                <a href="/register" class="btn btn-primary" onClick={handleNav('/register')}>
                  <span>Buat profil</span>
                  <ArrowRightIcon size={15} />
                </a>
                <a href="/#indeks" class="btn btn-secondary" onClick={handleNav('/#indeks')}>
                  Lihat indeks loker
                </a>
              </div>
            </section>

            <section id="indeks" aria-labelledby="indeks-heading">
              <div class="feed-toolbar">
                <h2 id="indeks-heading" class="mono-label" style={{ margin: 0 }}>
                  LOWONGAN TERBARU · {selectedJobType}
                </h2>
                <span class="mono-meta">
                  {filteredJobs.length} / {totalJobsCount} posisi
                </span>
              </div>

              {jobsState === 'loading' && (
                <div class="state-panel" role="status">
                  <h3 class="state-title">Memuat daftar lowongan</h3>
                  <p class="state-desc">Sedang mengambil data terbaru dari server.</p>
                </div>
              )}

              {jobsState === 'error' && (
                <div class="state-panel state-panel--error" role="alert">
                  <h3 class="state-title state-error">Gagal memuat lowongan</h3>
                  <p class="state-desc">Terjadi kendala saat menyiapkan indeks lowongan.</p>
                  <button type="button" class="btn btn-secondary" onClick={resetJobFilter}>
                    <RefreshIcon size={14} />
                    <span>Muat ulang</span>
                  </button>
                </div>
              )}

              {jobsState === 'ready' && filteredJobs.length === 0 && (
                <div class="state-panel">
                  <h3 class="state-title">Belum ada lowongan pada tipe ini</h3>
                  <p class="state-desc">
                    Pilih tipe kerja lain atau tampilkan seluruh lowongan yang tersedia.
                  </p>
                  <button type="button" class="btn btn-secondary" onClick={resetJobFilter}>
                    Tampilkan semua
                  </button>
                </div>
              )}

              {jobsState === 'ready' && filteredJobs.length > 0 && (
                <div class="job-list">
                  {filteredJobs.map((job) => (
                    <JobRow
                      key={job.slug}
                      job={job}
                      onOpenJob={(slug) => onNavigate(`/jobs/${encodeURIComponent(slug)}`)}
                    />
                  ))}
                </div>
              )}
            </section>

            <section id="tentang" class="notes-block" aria-labelledby="tentang-heading">
              <h2 id="tentang-heading" class="mono-label" style={{ margin: 0 }}>
                PRINSIP PLATFORM
              </h2>
              <ol class="notes-list">
                {highlights.map((item) => (
                  <li key={item.id} class="notes-item">
                    <span class="mono-label" style={{ paddingTop: '2px' }}>
                      {item.code}
                    </span>
                    <div>
                      <h3 class="notes-title">{item.title}</h3>
                      <p class="notes-desc">{item.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* Right rail (280px desktop): how it works + compact CTA */}
          <aside class="right-rail" aria-label="Panduan singkat dan aksi akun">
            <section id="cara-kerja" class="panel-box" aria-labelledby="cara-kerja-heading">
              <h2 id="cara-kerja-heading" class="mono-label" style={{ margin: 0 }}>
                CARA KERJA
              </h2>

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
                  Pelamar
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
                  UMKM
                </button>
              </div>

              <div
                id="panel-steps"
                role="tabpanel"
                aria-labelledby={audienceTab === 'applicant' ? 'tab-applicant' : 'tab-company'}
              >
                <ol class="compact-steps">
                  {activeSteps.map((step) => (
                    <li key={`${audienceTab}-${step.number}`} class="compact-step">
                      <span class="mono-label" style={{ paddingTop: '2px' }}>
                        {step.number}
                      </span>
                      <div>
                        <h3 class="compact-step-title">{step.title}</h3>
                        <p class="compact-step-desc">{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            <section class="panel-box" aria-labelledby="rail-cta-heading">
              <div class="mono-label">MULAI</div>
              <h2 id="rail-cta-heading" class="rail-cta-title">
                Satu akun untuk melamar atau merekrut.
              </h2>
              <p class="rail-cta-desc">
                Pilih peran sebagai Pelamar atau UMKM saat proses onboarding selesai.
              </p>
              <div class="auth-actions">
                <a href="/register" class="btn btn-primary" onClick={handleNav('/register')}>
                  Daftar sekarang
                </a>
                <a href="/login" class="btn btn-secondary" onClick={handleNav('/login')}>
                  Masuk
                </a>
              </div>
            </section>
          </aside>
        </div>
      </main>

      <Footer connection={connection} onRetryConnection={retryConnection} />
    </div>
  )
}
