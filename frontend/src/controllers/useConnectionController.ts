import { useCallback, useEffect, useState } from 'preact/hooks'
import { fetchSystemStatus, type BackendConnectionState } from '../models/landingModel'

export function useConnectionController() {
  const [connection, setConnection] = useState<BackendConnectionState>({ status: 'loading' })
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setConnection({ status: 'loading' })

    fetchSystemStatus(controller.signal)
      .then((json) => {
        setConnection({
          status: 'connected',
          message: json.message,
        })
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setConnection({
          status: 'error',
          message: err instanceof Error ? err.message : 'Gagal menghubungi server',
        })
      })

    return () => controller.abort()
  }, [reloadTick])

  const retryConnection = useCallback(() => {
    setReloadTick((prev) => prev + 1)
  }, [])

  return { connection, retryConnection }
}
