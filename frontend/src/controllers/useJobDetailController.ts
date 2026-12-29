import type { JobSummary } from '../models/jobModel'

export function useJobDetailController(_slug: string): { job: JobSummary | null } {
  // Backend belum menyediakan endpoint publik detail loker; tidak mengarang data.
  return { job: null }
}
