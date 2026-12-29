import { useCallback, useEffect, useState } from 'preact/hooks'

export type AppRoute =
  | { kind: 'landing' }
  | { kind: 'login'; next: string | null }
  | { kind: 'register' }
  | { kind: 'job'; slug: string }
  | { kind: 'not-found'; path: string }

function sanitizeNextParam(raw: string | null): string | null {
  if (!raw) return null
  // Sesuai DESIGN.md: `next` hanya boleh path internal (diawali `/`, bukan `//`).
  if (!raw.startsWith('/') || raw.startsWith('//')) return null
  return raw
}

export function parseRoute(pathname: string, search: string): AppRoute {
  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname

  if (cleanPath === '/' || cleanPath === '') {
    return { kind: 'landing' }
  }
  if (cleanPath === '/login') {
    const params = new URLSearchParams(search)
    return { kind: 'login', next: sanitizeNextParam(params.get('next')) }
  }
  if (cleanPath === '/register') {
    return { kind: 'register' }
  }
  if (cleanPath.startsWith('/jobs/')) {
    const slug = decodeURIComponent(cleanPath.slice('/jobs/'.length))
    if (slug.length > 0 && !slug.includes('/')) {
      return { kind: 'job', slug }
    }
  }

  return { kind: 'not-found', path: cleanPath }
}

export function useRouterController() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRoute(window.location.pathname, window.location.search),
  )

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseRoute(window.location.pathname, window.location.search))
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin)
    if (url.origin !== window.location.origin) return

    const nextTarget = `${url.pathname}${url.search}${url.hash}`
    const currentTarget = `${window.location.pathname}${window.location.search}${window.location.hash}`

    if (nextTarget !== currentTarget) {
      window.history.pushState({}, '', nextTarget)
    }

    setRoute(parseRoute(url.pathname, url.search))

    if (url.hash) {
      const id = url.hash.slice(1)
      window.requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
      })
    } else {
      window.scrollTo({ top: 0 })
    }
  }, [])

  return { route, navigate }
}
