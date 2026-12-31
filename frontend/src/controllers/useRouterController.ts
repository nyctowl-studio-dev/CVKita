import { useCallback, useEffect, useState } from 'preact/hooks'

export type AppRoute =
  | { kind: 'landing' }
  | { kind: 'jobs' }
  | { kind: 'job'; slug: string }
  | { kind: 'onboarding' }
  | { kind: 'applicant-profile'; slug: string }
  | { kind: 'company-profile'; slug: string }
  | { kind: 'login'; next: string | null }
  | { kind: 'register' }
  | { kind: 'forgot-password' }
  | { kind: 'reset-password' }
  | { kind: 'verify-email' }
  | { kind: 'not-found'; path: string }

function sanitizeNextParam(raw: string | null): string | null {
  if (!raw) return null
  // Hanya path internal: diawali `/`, bukan `//`, tanpa backslash.
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return null
  return raw
}

export function parseRoute(pathname: string, search: string): AppRoute {
  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname

  if (cleanPath === '/' || cleanPath === '') {
    return { kind: 'landing' }
  }
  if (cleanPath === '/jobs') {
    return { kind: 'jobs' }
  }
  if (cleanPath.startsWith('/jobs/')) {
    const slug = decodeURIComponent(cleanPath.slice('/jobs/'.length))
    if (slug.length > 0 && !slug.includes('/')) {
      return { kind: 'job', slug }
    }
  }
  if (cleanPath === '/onboarding') {
    return { kind: 'onboarding' }
  }
  if (cleanPath.startsWith('/in/')) {
    const slug = decodeURIComponent(cleanPath.slice('/in/'.length))
    if (slug.length > 0 && !slug.includes('/')) {
      return { kind: 'applicant-profile', slug }
    }
  }
  if (cleanPath.startsWith('/company/')) {
    const slug = decodeURIComponent(cleanPath.slice('/company/'.length))
    if (slug.length > 0 && !slug.includes('/')) {
      return { kind: 'company-profile', slug }
    }
  }
  if (cleanPath === '/login') {
    const params = new URLSearchParams(search)
    return { kind: 'login', next: sanitizeNextParam(params.get('next')) }
  }
  if (cleanPath === '/register') {
    return { kind: 'register' }
  }
  if (cleanPath === '/forgot-password') {
    return { kind: 'forgot-password' }
  }
  if (cleanPath === '/reset-password') {
    return { kind: 'reset-password' }
  }
  if (cleanPath === '/verify-email') {
    return { kind: 'verify-email' }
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
