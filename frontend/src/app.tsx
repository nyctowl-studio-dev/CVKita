import { useEffect, useState } from 'preact/hooks'
import { fetchHello, type HelloResponse } from './api/client'

export function App() {
  const [data, setData] = useState<HelloResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchHello(controller.signal)
      .then((json) => setData(json))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setError(err instanceof Error ? err.message : 'Unknown error')
      })

    return () => controller.abort()
  }, [])

  return (
    <main class="container">
      <h1>CVKita — Hello World</h1>
      <p>CI/CD &amp; deploy test berhasil terhubung.</p>
      {error && <p class="error">Gagal terhubung ke backend: {error}</p>}
      {data ? (
        <p>
          <strong>{data.message}</strong> (status: {data.status})
        </p>
      ) : (
        !error && <p>Menghubungkan ke backend...</p>
      )}
    </main>
  )
}
