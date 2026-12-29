import type { JobSummary } from '../../models/jobModel'

interface JobRowProps {
  job: JobSummary
  onOpenJob: (slug: string) => void
}

export function JobRow({ job, onOpenJob }: JobRowProps) {
  const href = `/jobs/${encodeURIComponent(job.slug)}`

  const handleClick = (event: MouseEvent) => {
    event.preventDefault()
    onOpenJob(job.slug)
  }

  return (
    <a href={href} class="job-row" onClick={handleClick}>
      <div>
        <h3 class="item-title">{job.title}</h3>
        <div class="job-row-meta">
          <span>{job.company}</span>
          <span>{job.type}</span>
          <span>{job.location}</span>
          {job.isHiring && <span class="status">Sedang merekrut</span>}
        </div>
      </div>

      <div class="job-row-side">
        <span>{job.salary}</span>
        <span class="meta-text tabular-nums">{job.postedDate}</span>
      </div>
    </a>
  )
}
