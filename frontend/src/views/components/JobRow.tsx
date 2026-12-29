import type { JobPreview } from '../../models/landingModel'
import { ArrowRightIcon, MapPinIcon } from './Icons'

interface JobRowProps {
  job: JobPreview
  onOpenJob: (slug: string) => void
}

export function JobRow({ job, onOpenJob }: JobRowProps) {
  const href = `/jobs/${encodeURIComponent(job.slug)}`

  const handleClick = (event: MouseEvent) => {
    event.preventDefault()
    onOpenJob(job.slug)
  }

  return (
    <article class="job-row">
      <div class="job-main">
        <div class="job-title-line">
          <h3 class="job-title">{job.title}</h3>
          {job.isHiringUrgent && (
            <span class="status-line">
              <span class="status-dot status-dot--accent" aria-hidden="true" />
              <span class="mono-label">SEDANG MEREKRUT</span>
            </span>
          )}
        </div>
        <p class="job-company">{job.company}</p>
        <div class="job-meta mono-meta">
          <span>{job.type}</span>
          <span aria-hidden="true">·</span>
          <span class="status-line" style={{ gap: '4px' }}>
            <MapPinIcon size={12} />
            <span>{job.location}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>{job.postedLabel}</span>
        </div>
        <p class="job-skills">{job.skills.join(' · ')}</p>
      </div>

      <div class="job-side">
        <span class="job-salary">{job.salaryRange}</span>
        <a href={href} class="btn-link" onClick={handleClick}>
          <span>Lihat loker</span>
          <ArrowRightIcon size={14} />
        </a>
      </div>
    </article>
  )
}
