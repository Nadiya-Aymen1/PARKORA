import type { Metadata } from 'next'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/dashboard/primitives'
import { ParksGrid } from '@/components/dashboard/parks-grid'
import { DEMO_PARKS } from '@/lib/demo-data'

export const metadata: Metadata = { title: 'Park management' }

export default function AdminParksPage() {
  return (
    <>
      <PageHeader
        title="Park management"
        description="All parks under municipal management with their health and open issues."
        demo
        actions={
          <Button size="lg" className="h-10 px-4" disabled title="Available once the database is connected">
            <Plus className="size-4" aria-hidden="true" />
            Add park
          </Button>
        }
      />
      <ParksGrid parks={DEMO_PARKS} />
    </>
  )
}
