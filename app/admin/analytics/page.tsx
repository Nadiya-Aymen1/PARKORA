import type { Metadata } from 'next'
import { CategoryChart, ComplaintTrendChart } from '@/components/admin/admin-charts'
import { PageHeader, Panel } from '@/components/dashboard/primitives'

export const metadata: Metadata = { title: 'Analytics' }

export default function AnalyticsPage() {
  return (
    <>
      <PageHeader title="Analytics" description="Trends in complaint volume and resolution across the city." demo />
      <Panel title="Complaints over time" description="Submitted vs resolved, last 6 months">
        <ComplaintTrendChart />
      </Panel>
      <Panel title="Complaints by category">
        <CategoryChart />
      </Panel>
    </>
  )
}
