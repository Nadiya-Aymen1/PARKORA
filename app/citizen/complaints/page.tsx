import type { Metadata } from 'next'
import { PageHeader, Panel } from '@/components/dashboard/primitives'
import { ComplaintsTable } from '@/components/dashboard/complaints-table'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import type { Complaint } from '@/lib/types'

export const metadata: Metadata = { title: 'Complaint tracking' }

export default async function ComplaintTrackingPage() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from('complaints')
    .select('reference_code, title, park_id, category, severity, status, created_at, parks(name)')
    .eq('reporter_id', user?.id)
    .order('created_at', { ascending: false })

  const complaints: Complaint[] = (data ?? []).map((row) => {
    const complaint = row as {
      reference_code: string
      title: string
      park_id: string
      category: Complaint['category']
      severity: Complaint['severity']
      status: Complaint['status']
      created_at: string
      parks: { name: string } | { name: string }[] | null
    }

    const park = Array.isArray(complaint.parks) ? complaint.parks[0] : complaint.parks

    return {
      id: complaint.reference_code,
      title: complaint.title,
      parkId: complaint.park_id,
      parkName: park?.name ?? 'Unknown park',
      category: complaint.category,
      severity: complaint.severity,
      status: complaint.status,
      createdAt: complaint.created_at.slice(0, 10),
    }
  })

  return (
    <>
      <PageHeader title="Complaint tracking" description="Every report you have submitted and its current stage." />
      {error ? (
        <p className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          Your reports could not be loaded.
        </p>
      ) : (
        <Panel>
          {complaints.length > 0 ? (
            <ComplaintsTable complaints={complaints} />
          ) : (
            <p className="text-sm text-muted-foreground">You have not submitted any reports yet.</p>
          )}
        </Panel>
      )}
    </>
  )
}
