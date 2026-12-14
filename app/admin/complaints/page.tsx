import type { Metadata } from 'next'
import { PageHeader, Panel } from '@/components/dashboard/primitives'
import { ComplaintsTable } from '@/components/dashboard/complaints-table'
import { DEMO_COMPLAINTS } from '@/lib/demo-data'

export const metadata: Metadata = { title: 'Complaints' }

export default function AdminComplaintsPage() {
  return (
    <>
      <PageHeader title="Complaints" description="Every citizen report across all parks." demo />
      <Panel>
        <ComplaintsTable complaints={DEMO_COMPLAINTS} showReporter />
      </Panel>
    </>
  )
}
