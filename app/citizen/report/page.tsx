import type { Metadata } from 'next'
import { PageHeader } from '@/components/dashboard/primitives'
import { ReportForm } from '@/components/citizen/report-form'
import { createSupabaseServerClient } from '@/lib/supabase-server'

export const metadata: Metadata = { title: 'Report an issue' }

export default async function ReportPage() {
  const supabase = await createSupabaseServerClient()
  const { data: parks, error } = await supabase
    .from('parks')
    .select('id, name')
    .order('name')

  return (
    <>
      <PageHeader title="Report an issue" description="Tell us what needs fixing. Your report goes straight to the municipal team." />
      {error ? (
        <p className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {error.code === 'PGRST205'
            ? 'The parks table has not been created in Supabase. Run the PARKORA parks migration before submitting reports.'
            : 'Parks could not be loaded. Please check the database connection and parks RLS policy.'}
        </p>
      ) : (
        <ReportForm parks={(parks ?? []).map((park) => ({ id: park.id, name: park.name }))} />
      )}
    </>
  )
}
