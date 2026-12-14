import { ClipboardList, HeartPulse, Trees, Users } from 'lucide-react'
import { CategoryChart, ComplaintTrendChart } from '@/components/admin/admin-charts'
import { ComplaintsTable } from '@/components/dashboard/complaints-table'
import { PageHeader, Panel, StatCard } from '@/components/dashboard/primitives'
import { DEMO_COMPLAINTS, DEMO_PARKS, DEMO_WORKERS } from '@/lib/demo-data'

export default function AdminOverviewPage() {
  const avgHealth = Math.round(DEMO_PARKS.reduce((s, p) => s + p.healthScore, 0) / DEMO_PARKS.length)
  const openIssues = DEMO_PARKS.reduce((s, p) => s + p.openIssues, 0)
  const activeWorkers = DEMO_WORKERS.filter((w) => w.status !== 'off_duty').length

  return (
    <>
      <PageHeader title="Operations overview" description="City-wide view of park conditions, complaints and crews." demo />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Parks managed" value={DEMO_PARKS.length} icon={Trees} />
        <StatCard label="Open issues" value={openIssues} icon={ClipboardList} />
        <StatCard label="Average health" value={avgHealth} icon={HeartPulse} hint="Out of 100" />
        <StatCard label="Crews on shift" value={`${activeWorkers}/${DEMO_WORKERS.length}`} icon={Users} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Complaints over time" description="Submitted vs resolved, last 6 months">
          <ComplaintTrendChart />
        </Panel>
        <Panel title="By category" description="All-time complaint volume">
          <CategoryChart />
        </Panel>
      </div>
      <Panel title="Latest complaints">
        <ComplaintsTable complaints={DEMO_COMPLAINTS.slice(0, 5)} showReporter />
      </Panel>
    </>
  )
}
