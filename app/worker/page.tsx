import Link from 'next/link'
import { CheckCircle2, ClipboardList, Wrench } from 'lucide-react'
import { ComplaintsTable } from '@/components/dashboard/complaints-table'
import { PageHeader, Panel, StatCard } from '@/components/dashboard/primitives'
import { DEMO_COMPLAINTS } from '@/lib/demo-data'

export default function WorkerOverviewPage() {
  const jobs = DEMO_COMPLAINTS.filter((c) => c.status === 'assigned' || c.status === 'in_progress')
  const done = DEMO_COMPLAINTS.filter((c) => c.status === 'resolved').length

  return (
    <>
      <PageHeader title="Today on shift" description="Your assigned repairs and recent completions." demo />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Assigned jobs" value={jobs.length} icon={ClipboardList} />
        <StatCard label="In progress" value={jobs.filter((j) => j.status === 'in_progress').length} icon={Wrench} />
        <StatCard label="Completed" value={done} icon={CheckCircle2} hint="This month" />
      </div>
      <Panel
        title="Your queue"
        action={
          <Link href="/worker/jobs" className="text-sm font-medium text-primary hover:underline">
            All jobs
          </Link>
        }
      >
        <ComplaintsTable complaints={jobs} />
      </Panel>
    </>
  )
}
