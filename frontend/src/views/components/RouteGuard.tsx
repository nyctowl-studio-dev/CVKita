import type { ComponentChildren } from 'preact'
import { useEffect } from 'preact/hooks'
import type { MeResponse } from '../../models/authModel'

interface RouteGuardProps {
  me: MeResponse | null
  loading: boolean
  allowedRoles?: string[]
  currentPath: string
  onNavigate: (path: string) => void
  children: ComponentChildren
}

export function RouteGuard({
  me,
  loading,
  allowedRoles,
  currentPath,
  onNavigate,
  children,
}: RouteGuardProps) {
  useEffect(() => {
    if (!loading && !me) {
      const next = encodeURIComponent(currentPath)
      onNavigate(`/login?next=${next}`)
    }
  }, [loading, me, currentPath, onNavigate])

  if (loading) {
    return (
      <main class="solo-page">
        <div class="solo-box">
          <p class="solo-desc">Memeriksa sesi...</p>
        </div>
      </main>
    )
  }

  if (!me) {
    return null
  }

if (allowedRoles && (!me.role || !allowedRoles.includes(me.role))) {
    return (
      <main class="solo-page">
        <div class="solo-box">
          <a href="/" class="brand">
            CVKita
          </a>
          <h1 class="solo-title">Akses ditolak</h1>
          <p class="solo-desc">
            Anda tidak memiliki izin untuk membuka halaman ini.
          </p>
          <div class="solo-actions">
            <button
              type="button"
              class="btn btn-primary"
              onClick={() => onNavigate('/')}
            >
              Kembali ke beranda
            </button>
          </div>
        </div>
      </main>
    )
  }

  return <>{children}</>
}
