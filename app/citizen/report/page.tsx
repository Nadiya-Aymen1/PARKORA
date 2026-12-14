import type { Metadata } from 'next'
import { PageHeader } from '@/components/dashboard/primitives'
import { ReportForm } from '@/components/citizen/report-form'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { PROTOTYPE_PARKS } from '@/lib/prototype-parks'

export const metadata: Metadata = { title: 'Report an issue' }

export default async function ReportPage({ searchParams }: { searchParams: Promise<{ park?: string }> }) {
  const params = await searchParams
  const supabase = await createSupabaseServerClient()
  const { data } = await supabase
    .from('parks')
    .select('id, name')
    .in('name', PROTOTYPE_PARKS.map((park) => park.name))

  const dbParks = data ?? []
  const parks = PROTOTYPE_PARKS.map((park) => {
    const dbPark = dbParks.find((item) => item.name === park.name)
    return {
      id: dbPark?.id ?? '',
      name: park.name,
      address: park.address,
      slug: park.slug,
    }
  })

  return (
    <>
      <PageHeader title="Report an issue" description="Select a Bengaluru park and tell us what needs fixing." />
      <ReportForm parks={parks} initialParkSlug={params.park} />
    </>
  )
}
