import { useEffect, useState } from 'preact/hooks'

interface PublicProfilePageProps {
  kind: 'applicant' | 'company'
  slug: string
  onNavigate: (path: string) => void
}

interface ProfileData {
  slug: string
  name: string
  headline?: string | null
  location?: string | null
  workStatus?: string | null
  industry?: string | null
  address?: string | null
  description?: string | null
  verified?: boolean
}

export function PublicProfilePage({ kind, slug, onNavigate }: PublicProfilePageProps) {
  const [data, setData] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    setLoading(true)
    setNotFound(false)
    const endpoint = kind === 'applicant' ? `/api/v1/in/${slug}` : `/api/v1/company/${slug}`
    fetch(endpoint)
      .then(async (res) => {
        if (res.status === 301) {
          const body = await res.json().catch(() => ({}))
          if (body.redirect) onNavigate(body.redirect)
          return
        }
        if (!res.ok) {
          setNotFound(true)
          return
        }
        setData(await res.json())
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [kind, slug, onNavigate])

  if (loading) {
    return (
      <main class="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex items-center justify-center px-4">
        <p class="text-[16px] text-[var(--ink-secondary)]">Memuat profil...</p>
      </main>
    )
  }

  if (notFound || !data) {
    return (
      <main class="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex items-center justify-center px-4">
        <div class="max-w-[400px] w-full">
          <h1 class="text-[28px] font-bold leading-[1.2]">Profil tidak ditemukan</h1>
          <p class="mt-2 text-[16px] leading-[1.6] text-[var(--ink-secondary)]">
            Halaman {kind === 'applicant' ? `/in/${slug}` : `/company/${slug}`} tidak tersedia.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            class="mt-6 h-[44px] px-5 rounded-[6px] bg-[var(--accent)] text-white text-[15px] font-medium hover:bg-[var(--accent-hover)] transition-colors"
          >
            Kembali ke beranda
          </button>
        </div>
      </main>
    )
  }

  return (
    <main class="min-h-screen bg-[var(--bg)] text-[var(--ink)] px-4 md:px-6 py-10">
      <div class="max-w-[1120px] mx-auto">
        <header class="border-b border-[var(--border)] pb-6 mb-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault()
              onNavigate('/')
            }}
            class="inline-block text-[18px] font-extrabold text-[var(--ink)] mb-6"
          >
            CVKita
          </a>

          <h1 class="text-[28px] md:text-[32px] font-bold leading-[1.2] text-[var(--ink)]">
            {data.name}
          </h1>

          {kind === 'applicant' && data.workStatus && (
            <p class="mt-2 text-[14px] font-medium text-[var(--accent)]">
              {data.workStatus}
            </p>
          )}

          {kind === 'company' && data.verified && (
            <p class="mt-2 text-[14px] font-medium text-[var(--accent)]">
              Usaha terverifikasi
            </p>
          )}

          <p class="mt-3 text-[16px] leading-[1.6] text-[var(--ink-secondary)] max-w-[65ch]">
            {kind === 'applicant' ? data.headline : data.industry || 'UMKM'}
          </p>

          {(data.location || data.address) && (
            <p class="mt-1 text-[14px] text-[var(--ink-secondary)]">
              {kind === 'applicant' ? data.location : data.address}
            </p>
          )}
        </header>

        {kind === 'company' && data.description && (
          <section class="max-w-[65ch]">
            <h2 class="text-[22px] md:text-[24px] font-bold leading-[1.3] mb-3">
              Tentang usaha
            </h2>
            <p class="text-[16px] leading-[1.6] text-[var(--ink-secondary)]">
              {data.description}
            </p>
          </section>
        )}
      </div>
    </main>
  )
}
