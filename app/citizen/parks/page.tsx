import type { Metadata } from 'next'
import { PageHeader } from '@/components/dashboard/primitives'
import { ParkCards } from '@/components/citizen/park-cards'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { PROTOTYPE_PARKS } from '@/lib/prototype-parks'

export const metadata: Metadata = { title: 'Find parks' }

export default async function FindParksPage() {
  const supabase = await createSupabaseServerClient()
  const { error } = await supabase
    .from('parks')
    .select('id')
    .limit(1)

  return (
    <>
      <PageHeader title="Find parks" description="Browse four Bengaluru parks and select one to report an issue." />
      {error?.code === 'PGRST205' && (
        <p className="rounded-xl border border-info/30 bg-info/10 p-4 text-sm text-info">
          Prototype park locations are available below. Supabase park setup is pending.
        </p>
      )}
      <ParkCards parks={PROTOTYPE_PARKS} reportLink />
    </>
  )
}
