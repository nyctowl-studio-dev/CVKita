import { useMemo } from 'preact/hooks'
import { SAMPLE_JOBS } from '../models/landingModel'
import { useConnectionController } from './useConnectionController'

export function useJobDetailController(slug: string) {
  const { connection, retryConnection } = useConnectionController()

  const job = useMemo(
    () => SAMPLE_JOBS.find((item) => item.slug === slug) ?? null,
    [slug],
  )

  return {
    job,
    connection,
    retryConnection,
  }
}
