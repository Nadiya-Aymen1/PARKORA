import type { Metadata } from 'next'
import { PageHeader, Panel, StatusBadge } from '@/components/dashboard/primitives'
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
    .select('reference_code, title, description, park_id, category, severity, status, created_at, photo_paths, parks(name)')
    .eq('reporter_id', user?.id)
    .order('created_at', { ascending: false })

  const complaintRows = await Promise.all(
    (data ?? []).map(async (row) => {
      const complaint = row as {
        reference_code: string
        title: string
        description: string | null
        park_id: string
        category: Complaint['category']
        severity: Complaint['severity']
        status: Complaint['status']
        created_at: string
        photo_paths: string[] | null
        parks: { name: string } | { name: string }[] | null
      }
      const park = Array.isArray(complaint.parks) ? complaint.parks[0] : complaint.parks

      let photoUrl: string | null = null
      const photoPath = complaint.photo_paths?.[0]
      if (photoPath) {
        const { data: signed } = await supabase.storage
          .from('complaint-photos')
          .createSignedUrl(photoPath, 3600)
        photoUrl = signed?.signedUrl ?? null
      }

      return {
        id: complaint.reference_code,
        title: complaint.title,
        description: complaint.description ?? '',
        parkName: park?.name ?? 'Unknown park',
        status: complaint.status,
        createdAt: complaint.created_at.slice(0, 10),
        photoUrl,
      }
    }),
  )

  const complaints = complaintRows

  return (
    <>
      <PageHeader title="Complaint tracking" description="Follow every report you submitted through its current stage." />

      {error && error.code !== 'PGRST205' && (
        <p className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Your complaint history is temporarily unavailable.
        </p>
      )}

      {complaints.length === 0 && !error ? (
        <Panel title="No complaints yet">
          <p className="text-sm text-muted-foreground">
            You haven't submitted any complaints yet. Report an issue in one of your local parks to get started.
          </p>
        </Panel>
      ) : (
        <div className="grid gap-4">
          {complaints.map((complaint) => (
            <Panel key={complaint.id} title={complaint.parkName}>
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-mono text-xs text-muted-foreground">Complaint ID: {complaint.id}</p>
                  <StatusBadge status={complaint.status} />
                </div>
                <p className="text-sm leading-relaxed">{complaint.description || complaint.title}</p>
                <p className="text-xs text-muted-foreground">Submitted: {complaint.createdAt}</p>
                {complaint.photoUrl && (
                  <img
                    src={complaint.photoUrl}
                    alt={`Photograph for complaint ${complaint.id}`}
                    className="h-56 w-full rounded-xl border object-cover sm:w-80"
                  />
                )}
              </div>
            </Panel>
          ))}
        </div>
      )}
    </>
  )
}
