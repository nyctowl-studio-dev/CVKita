import { useCallback, useMemo, useState } from 'preact/hooks'
import {
  JOB_TYPE_FILTERS,
  filterJobsByType,
  type JobListState,
  type JobSummary,
  type JobTypeFilter,
} from '../models/jobModel'

export function useJobsController() {
  const [selectedFilter, setSelectedFilter] = useState<JobTypeFilter>('Semua')

  // Backend belum menyediakan endpoint publik loker; tidak mengarang endpoint/data.
  const allJobs: readonly JobSummary[] = []
  const listState: JobListState = 'empty'

  const jobs = useMemo(
    () => filterJobsByType(allJobs, selectedFilter),
    [allJobs, selectedFilter],
  )

  const selectFilter = useCallback((filter: JobTypeFilter) => {
    setSelectedFilter(filter)
  }, [])

  const resetFilter = useCallback(() => {
    setSelectedFilter('Semua')
  }, [])

  return {
    filters: JOB_TYPE_FILTERS,
    selectedFilter,
    selectFilter,
    resetFilter,
    jobs,
    listState: listState as JobListState,
  }
}
