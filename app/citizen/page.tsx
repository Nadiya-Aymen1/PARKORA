import Link from 'next/link'
import { CheckCircle2, CircleDot, Clock, FileText, MessageSquareWarning, UserCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ComplaintsTable } from '@/components/dashboard/complaints-table'
import { PageHeader, Panel, StatCard } from '@/components/dashboard/primitives'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import type { Complaint } from '@/lib/types'

export default async function CitizenOverviewPage() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from('complaints')
    .select('reference_code, title, park_id, category, severity, status, created_at, parks(name)')
    .eq('reporter_id', user?.id)
    .order('created_at', { ascending: false })
    .limit(20)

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

  const open = complaints.filter((complaint) => !['resolved', 'rejected'].includes(complaint.status)).length
  const resolved = complaints.filter((complaint) => complaint.status === 'resolved').length

  const activity = complaints.slice(0, 4).map((complaint) => {
    if (complaint.status === 'resolved') {
      return { id: complaint.id, message: `${complaint.id} was marked as resolved`, kind: 'resolved' as const }
    }
    if (complaint.status === 'assigned' || complaint.status === 'in_progress') {
      return { id: complaint.id, message: `${complaint.id} was assigned or is in progress`, kind: 'progress' as const }
    }
    return { id: complaint.id, message: `You submitted ${complaint.id}`, kind: 'submitted' as const }
  })

  const ACTIVITY_ICON = { submitted: FileText, assigned: UserCheck, progress: CircleDot, resolved: CheckCircle2 }

  return (
    <>
      <PageHeader
        title="Your park reports"
        description="Report issues in your local parks and follow every step until they are fixed."
        actions={
          <Button size="lg" className="h-10 px-4" nativeButton={false} render={<Link href="/citizen/report" />}>
            <MessageSquareWarning className="size-4" aria-hidden="true" />
            Report an issue
          </Button>
        }
      />

      {error ? (
        <p className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          Your reports could not be loaded.
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Total reports" value={complaints.length} icon={FileText} hint="Submitted by you" />
            <StatCard label="Open" value={open} icon={Clock} hint="Awaiting resolution" />
            <StatCard label="Resolved" value={resolved} icon={CheckCircle2} hint="Fixed by crews" />
          </div>
          <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
            <Panel
              title="Recent reports"
              action={
                <Link href="/citizen/complaints" className="text-sm font-medium text-primary hover:underline">
                  View all
                </Link>
              }
            >
              {complaints.length > 0 ? (
                <ComplaintsTable complaints={complaints.slice(0, 5)} />
              ) : (
                <p className="text-sm text-muted-foreground">You have not submitted any reports yet.</p>
              )}
            </Panel>
            <Panel title="Activity">
              {activity.length > 0 ? (
                <ol className="flex flex-col gap-4">
                  {activity.map((item) => {
                    const Icon = ACTIVITY_ICON[item.kind]
                    return (
                      <li key={item.id} className="flex gap-3">
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <p className="text-sm leading-snug">{item.message}</p>
                      </li>
                    )
                  })}
                </ol>
              ) : (
                <p className="text-sm text-muted-foreground">New report activity will appear here.</p>
              )}
            </Panel>
          </div>
        </>
      )}
    </>
  )
}
