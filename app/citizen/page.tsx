import Link from 'next/link'
import { CheckCircle2, Clock, FileText, MessageSquareWarning } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ComplaintsTable } from '@/components/dashboard/complaints-table'
import { PageHeader, Panel, StatCard } from '@/components/dashboard/primitives'
import { ParkCards } from '@/components/citizen/park-cards'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import { PROTOTYPE_PARKS } from '@/lib/prototype-parks'
import type { Complaint } from '@/lib/types'

export default async function CitizenOverviewPage() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from('complaints')
    .select('reference_code, title, description, park_id, category, severity, status, created_at, parks(name)')
    .eq('reporter_id', user?.id)
    .order('created_at', { ascending: false })

  const complaints: Complaint[] = (data ?? []).map((row) => {
    const complaint = row as {
      reference_code: string
      title: string
      description: string | null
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
      description: complaint.description ?? '',
      parkId: complaint.park_id,
      parkName: park?.name ?? 'Unknown park',
      category: complaint.category,
      severity: complaint.severity,
      status: complaint.status,
      createdAt: complaint.created_at.slice(0, 10),
    }
  })

  const open = complaints.filter((complaint) => !['resolved', 'rejected'].includes(complaint.status)).length
  const resolved = complaints.filter((complaint) => complaint.status === 'resolved').length

  return (
    <>
      <PageHeader
        title="Your park reports"
        description="Report issues in your local parks and follow every step until they are fixed."
        actions={
          <Button nativeButton={false} size="lg" className="h-10 px-4" render={<Link href="/citizen/report" />}>
            <MessageSquareWarning className="size-4" aria-hidden="true" />
            Report an Issue
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total reports" value={complaints.length} icon={FileText} hint="Submitted by you" />
        <StatCard label="Open" value={open} icon={Clock} hint="Awaiting resolution" />
        <StatCard label="Resolved" value={resolved} icon={CheckCircle2} hint="Fixed by crews" />
      </div>

      <Panel title="Parks in Bengaluru" description="Choose a park to start a complaint.">
        <ParkCards parks={PROTOTYPE_PARKS} reportLink />
      </Panel>

      {error && error.code !== 'PGRST205' && (
        <p className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Recent complaints are temporarily unavailable. Your park reporting options are still available.
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Panel
          title="Recent reports"
          action={<Link href="/citizen/complaints" className="text-sm font-medium text-primary hover:underline">View all</Link>}
        >
          {complaints.length > 0 ? (
            <ComplaintsTable complaints={complaints.slice(0, 5)} />
          ) : (
            <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed p-5">
              <p className="text-sm text-muted-foreground">You haven't reported any issues yet.</p>
              <Button nativeButton={false} size="lg" render={<Link href="/citizen/report" />}>
                Report an Issue
              </Button>
            </div>
          )}
        </Panel>

        <Panel title="How tracking works">
          <ol className="grid gap-3 text-sm">
            {['Submitted', 'Under Review', 'Assigned', 'Resolved'].map((step, index) => (
              <li key={step} className="flex items-center gap-3">
                <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </>
  )
}
