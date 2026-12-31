import { useState } from 'preact/hooks'
import { AuthLayout } from '../components/AuthLayout'

interface OnboardingPageProps {
  onSuccess: (slug: string, role: 'applicant' | 'company') => void
}

function toSlug(raw: string) {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function OnboardingPage({ onSuccess }: OnboardingPageProps) {
  const [role, setRole] = useState<'applicant' | 'company'>('applicant')
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugEdited, setSlugEdited] = useState(false)
  const [headline, setHeadline] = useState('')
  const [location, setLocation] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: Event) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const finalSlug = slug || toSlug(name)
      const payload =
        role === 'applicant'
          ? { role, name, slug: finalSlug, headline, location }
          : { role, name, slug: finalSlug, address: location, description: headline }

      const res = await fetch('/api/v1/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'Gagal menyimpan profil.')
        return
      }
      onSuccess(data.slug, data.role)
    } catch {
      setError('Terjadi kesalahan jaringan.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Lengkapi profil Anda"
      subtitle="Pilih peran dan tentukan alamat profil publik Anda di CVKita."
    >
      <form onSubmit={handleSubmit} class="space-y-4">
        {error && (
          <p role="alert" class="text-[14px] text-[var(--danger)]">
            {error}
          </p>
        )}

        <div class="grid grid-cols-2 gap-3" role="group" aria-label="Pilih peran">
          <button
            type="button"
            aria-pressed={role === 'applicant'}
            onClick={() => setRole('applicant')}
            class={`h-[44px] rounded-[6px] border text-[14px] font-medium transition-colors ${
              role === 'applicant'
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--border-control)] bg-[var(--bg)] text-[var(--ink)]'
            }`}
          >
            Pelamar
          </button>
          <button
            type="button"
            aria-pressed={role === 'company'}
            onClick={() => setRole('company')}
            class={`h-[44px] rounded-[6px] border text-[14px] font-medium transition-colors ${
              role === 'company'
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--border-control)] bg-[var(--bg)] text-[var(--ink)]'
            }`}
          >
            UMKM
          </button>
        </div>

        <div>
          <label for="ob-name" class="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
            {role === 'applicant' ? 'Nama lengkap' : 'Nama usaha'}
          </label>
          <input
            id="ob-name"
            type="text"
            required
            value={name}
            onInput={(e) => {
              const v = (e.currentTarget as HTMLInputElement).value
              setName(v)
              if (!slugEdited) setSlug(toSlug(v))
            }}
            class="w-full h-[44px] px-3 rounded-[6px] border border-[var(--border-control)] bg-[var(--bg)] text-[16px] text-[var(--ink)]"
          />
        </div>

        <div>
          <label for="ob-slug" class="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
            Slug profil ({role === 'applicant' ? '/in/' : '/company/'}
            {slug || 'nama-anda'})
          </label>
          <input
            id="ob-slug"
            type="text"
            required
            value={slug}
            onInput={(e) => {
              setSlugEdited(true)
              setSlug(toSlug((e.currentTarget as HTMLInputElement).value))
            }}
            class="w-full h-[44px] px-3 rounded-[6px] border border-[var(--border-control)] bg-[var(--bg)] text-[16px] text-[var(--ink)]"
          />
        </div>

        <div>
          <label for="ob-headline" class="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
            {role === 'applicant' ? 'Keahlian utama atau posisi' : 'Deskripsi singkat usaha'}
          </label>
          <input
            id="ob-headline"
            type="text"
            value={headline}
            onInput={(e) => setHeadline((e.currentTarget as HTMLInputElement).value)}
            class="w-full h-[44px] px-3 rounded-[6px] border border-[var(--border-control)] bg-[var(--bg)] text-[16px] text-[var(--ink)]"
          />
        </div>

        <div>
          <label for="ob-location" class="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
            {role === 'applicant' ? 'Kota domisili' : 'Alamat usaha'}
          </label>
          <input
            id="ob-location"
            type="text"
            value={location}
            onInput={(e) => setLocation((e.currentTarget as HTMLInputElement).value)}
            class="w-full h-[44px] px-3 rounded-[6px] border border-[var(--border-control)] bg-[var(--bg)] text-[16px] text-[var(--ink)]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          class="w-full h-[44px] rounded-[6px] bg-[var(--accent)] text-white text-[15px] font-medium hover:bg-[var(--accent-hover)] disabled:opacity-60 transition-colors"
        >
          {submitting ? 'Menyimpan...' : 'Simpan profil'}
        </button>
      </form>
    </AuthLayout>
  )
}
