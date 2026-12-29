export type JobTypeFilter = 'Semua' | 'Penuh waktu' | 'Paruh waktu' | 'Shift' | 'Harian'

export interface JobSummary {
  slug: string
  title: string
  company: string
  type: Exclude<JobTypeFilter, 'Semua'>
  location: string
  salary: string
  postedDate: string
  isHiring: boolean
}

export type JobListState = 'loading' | 'ready' | 'empty' | 'error'

export const JOB_TYPE_FILTERS: readonly JobTypeFilter[] = [
  'Semua',
  'Penuh waktu',
  'Paruh waktu',
  'Shift',
  'Harian',
]

export function filterJobsByType(
  jobs: readonly JobSummary[],
  filter: JobTypeFilter,
): readonly JobSummary[] {
  if (filter === 'Semua') return jobs
  return jobs.filter((job) => job.type === filter)
}
