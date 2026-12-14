import type { Metadata } from 'next'
import { PageHeader } from '@/components/dashboard/primitives'
import { ParksGrid } from '@/components/dashboard/parks-grid'
import { DEMO_PARKS } from '@/lib/demo-data'

export const metadata: Metadata = { title: 'Park health score' }

export default function HealthPage() {
  const ranked = [...DEMO_PARKS].sort((a, b) => a.healthScore - b.healthScore)
  return (
    <>
      <PageHeader title="Park health score" description="Parks ranked from most to least in need of attention." demo />
      <ParksGrid parks={ranked} />
    </>
  )
}
