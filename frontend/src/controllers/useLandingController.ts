import { useCallback, useState } from 'preact/hooks'
import { APPLICANT_STEPS, COMPANY_STEPS, SAMPLE_PROFILE } from '../models/landingModel'
import type { JobListState, JobSummary } from '../models/jobModel'

export type AudienceTab = 'applicant' | 'company'

export function useLandingController() {
  const [audienceTab, setAudienceTab] = useState<AudienceTab>('applicant')

  // Backend belum menyediakan endpoint publik loker; tidak mengarang endpoint/data.
  const latestJobs: readonly JobSummary[] = []
  const jobsState: JobListState = 'empty'

  const selectTab = useCallback((tab: AudienceTab) => {
    setAudienceTab(tab)
  }, [])

  const handleTabKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      setAudienceTab((prev) => (prev === 'applicant' ? 'company' : 'applicant'))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setAudienceTab('applicant')
    } else if (event.key === 'End') {
      event.preventDefault()
      setAudienceTab('company')
    }
  }, [])

  const activeSteps = audienceTab === 'applicant' ? APPLICANT_STEPS : COMPANY_STEPS

  return {
    sampleProfile: SAMPLE_PROFILE,
    audienceTab,
    selectTab,
    handleTabKeyDown,
    activeSteps,
    latestJobs,
    jobsState: jobsState as JobListState,
  }
}
