import { useJobsController } from '../../controllers/useJobsController'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { JobRow } from '../components/JobRow'

interface JobsPageProps {
  onNavigate: (to: string) => void
}

export function JobsPage({ onNavigate }: JobsPageProps) {
  const { filters, selectedFilter, selectFilter, resetFilter, jobs, listState } =
    useJobsController()

  return (
    <div class="shell">
      <Header onNavigate={onNavigate} />

      <main class="shell-main">
        <section class="section section--hero" aria-labelledby="jobs-page-title">
          <div class="container">
            <h1 id="jobs-page-title" class="page-title" style={{ marginBottom: '24px' }}>
              Daftar loker
            </h1>

            <div class="filter-bar" role="group" aria-label="Filter tipe kerja">
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  class="filter-btn"
                  aria-pressed={selectedFilter === filter}
                  onClick={() => selectFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>

            {listState === 'loading' && (
              <div class="state-block" role="status">
                <h2 class="state-title">Memuat daftar loker</h2>
                <p class="state-desc">Mohon tunggu sebentar.</p>
              </div>
            )}

            {listState === 'error' && (
              <div class="state-block" role="alert">
                <h2 class="state-title state-title--danger">Gagal memuat daftar loker</h2>
                <p class="state-desc">Silakan coba lagi beberapa saat lagi.</p>
              </div>
            )}

            {listState === 'empty' && (
              <div class="state-block">
                <h2 class="state-title">Belum ada loker untuk ditampilkan</h2>
                <p class="state-desc">
                  {selectedFilter === 'Semua'
                    ? 'Lowongan publik akan muncul di sini setelah endpoint daftar loker tersedia.'
                    : `Belum ada lowongan dengan tipe ${selectedFilter} saat ini.`}
                </p>
                <div class="state-action">
                  {selectedFilter === 'Semua' ? (
                    <a
                      href="/"
                      class="btn btn-secondary"
                      onClick={(event) => {
                        event.preventDefault()
                        onNavigate('/')
                      }}
                    >
                      Kembali ke beranda
                    </a>
                  ) : (
                    <button type="button" class="btn btn-secondary" onClick={resetFilter}>
                      Tampilkan semua loker
                    </button>
                  )}
                </div>
              </div>
            )}

            {listState === 'ready' && jobs.length > 0 && (
              <div class="job-list">
                {jobs.map((job) => (
                  <JobRow
                    key={job.slug}
                    job={job}
                    onOpenJob={(slug) => onNavigate(`/jobs/${encodeURIComponent(slug)}`)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer onNavigate={onNavigate} />
    </div>
  )
}
