import { useCallback, useMemo, useState } from 'preact/hooks'
import {
  APPLICANT_STEPS,
  COMPANY_STEPS,
  JOB_TYPE_FILTERS,
  PLATFORM_HIGHLIGHTS,
  SAMPLE_JOBS,
  filterJobsByType,
  type JobPreview,
  type JobPreviewState,
  type JobTypeFilter,
} from '../models/landingModel'
import { useConnectionController } from './useConnectionController'

export type AudienceTab = 'applicant' | 'company'

export function useLandingController() {
  const { connection, retryConnection } = useConnectionController()
  const [selectedJobType, setSelectedJobType] = useState<JobTypeFilter>('Semua')
  const [audienceTab, setAudienceTab] = useState<AudienceTab>('applicant')
  const [jobs] = useState<readonly JobPreview[]>(SAMPLE_JOBS)
  const [jobsState, setJobsState] = useState<JobPreviewState>('ready')

  const filteredJobs = useMemo(
    () => filterJobsByType(jobs, selectedJobType),
    [jobs, selectedJobType],
  )

  const selectJobType = useCallback((filter: JobTypeFilter) => {
    setSelectedJobType(filter)
  }, [])

  const resetJobFilter = useCallback(() => {
    setSelectedJobType('Semua')
    setJobsState('ready')
  }, [])

  const activeSteps = audienceTab === 'applicant' ? APPLICANT_STEPS : COMPANY_STEPS

  return {
    connection,
    retryConnection,
    highlights: PLATFORM_HIGHLIGHTS,
    jobTypeFilters: JOB_TYPE_FILTERS,
    selectedJobType,
    selectJobType,
    resetJobFilter,
    jobsState,
    filteredJobs,
    totalJobsCount: jobs.length,
    audienceTab,
    setAudienceTab,
    activeSteps,
  }
}
