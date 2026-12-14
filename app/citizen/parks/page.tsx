import type { Metadata } from 'next'
import { PageHeader } from '@/components/dashboard/primitives'
import { ParksGrid } from '@/components/dashboard/parks-grid'
import { IntegrationNotice } from '@/components/shared/status-notices'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import type { Park } from '@/lib/types'

export const metadata: Metadata = { title: 'Find parks' }

export default async function FindParksPage() {
  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase
    .from('parks')
    .select('id, name, district, area_hectares, health_score, amenities')
    .order('name')

  const parks: Park[] = (data ?? []).map((park) => {
    const parkData = park as {
      id: string
      name: string
      district: string
      area_hectares: number
      health_score: number
      amenities: string[] | null
    }

    return {
      id: parkData.id,
      name: parkData.name,
      district: parkData.district,
      areaHectares: Number(parkData.area_hectares),
      healthScore: parkData.health_score,
      openIssues: 0,
      amenities: parkData.amenities ?? [],
    }
  })

  const missingTable = error?.code === 'PGRST205'

  return (
    <>
      <PageHeader title="Find parks" description="Browse parks in your city, their amenities and current health." />
      {error && !missingTable && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          Parks could not be loaded. Please check the database connection.
        </p>
      )}
      {missingTable && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          The parks table has not been created in Supabase. Run the PARKORA parks migration in SQL Editor.
        </p>
      )}
      <IntegrationNotice integration="maps">The interactive park map will appear here.</IntegrationNotice>
      {parks.length > 0 ? <ParksGrid parks={parks} /> : !error ? (
        <p className="rounded-xl border p-6 text-sm text-muted-foreground">No parks have been added yet.</p>
      ) : null}
    </>
  )
}
