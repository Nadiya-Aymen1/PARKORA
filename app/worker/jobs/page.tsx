import type { Metadata } from 'next'
import { MapPin } from 'lucide-react'
import { PageHeader, SeverityIndicator, StatusBadge } from '@/components/dashboard/primitives'
import { DEMO_COMPLAINTS } from '@/lib/demo-data'

export const metadata: Metadata = { title: 'My jobs' }

export default function WorkerJobsPage() {
  const jobs = DEMO_COMPLAINTS.filter((c) => c.status !== 'rejected')

  return (
    <>
      <PageHeader title="My jobs" description="Repairs assigned to you, most urgent first." demo />
      <ul className="grid gap-4 md:grid-cols-2">
        {jobs.map((j) => (
          <li key={j.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-xs text-muted-foreground">{j.id}</span>
                <h2 className="font-semibold leading-snug">{j.title}</h2>
              </div>
              <StatusBadge status={j.status} />
            </div>
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="size-3.5" aria-hidden="true" />
              {j.parkName}
            </p>
            <div className="mt-auto flex items-center justify-between border-t pt-3">
              <SeverityIndicator severity={j.severity} />
              <span className="font-mono text-xs text-muted-foreground">{j.createdAt}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
