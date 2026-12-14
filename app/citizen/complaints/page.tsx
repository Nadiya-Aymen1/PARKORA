import type { Metadata } from 'next'
import { PageHeader, Panel, StatusBadge } from '@/components/dashboard/primitives'
import { ComplaintsTable } from '@/components/dashboard/complaints-table'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import type { Complaint } from '@/lib/types'

export const metadata: Metadata = { title: 'Complaint tracking' }

const SAMPLE_COMPLAINT: Complaint = {
  id: 'PKR-001',
  title: 'Overflowing dustbin near the walking area',
  parkId: 'cubbon-park',
  parkName: 'Cubbon Park',
  category: 'litter',
  severity: 'medium',
  status: 'under_review',
  createdAt: '2026-12-14',
}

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
      <PageHeader title="Complaint tracking" description="Follow every report through its current stage." />

      <Panel title="SAMPLE / DEMO DATA" description="This example is not an actual citizen submission.">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs text-muted-foreground">Complaint ID: {SAMPLE_COMPLAINT.id}</p>
              <h2 className="mt-1 font-semibold">{SAMPLE_COMPLAINT.title}</h2>
              <p className="text-sm text-muted-foreground">Park: {SAMPLE_COMPLAINT.parkName}</p>
            </div>
            <StatusBadge status="under_review" />
          </div>

          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {['Submitted', 'Under Review', 'Assigned', 'Resolved'].map((step, index) => (
              <li key={step} className="flex items-center gap-2">
                <span className={`flex size-7 items-center justify-center rounded-full text-xs font-semibold ${index <= 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                  {index + 1}
                </span>
                <span className="text-xs font-medium">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </Panel>

      {error && error.code !== 'PGRST205' && (
        <p className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Real complaint history is temporarily unavailable. The sample complaint above remains for demonstration.
        </p>
      )}

      <Panel title="Your real complaints">
        {complaints.length > 0 ? (
          <ComplaintsTable complaints={complaints} />
        ) : (
          <p className="text-sm text-muted-foreground">You haven't submitted any real complaints yet.</p>
        )}
      </Panel>
    </>
  )
}
