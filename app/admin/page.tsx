import Link from 'next/link'
import { CheckCircle2, ClipboardList, Clock } from 'lucide-react'
import { PageHeader, Panel, StatCard, StatusBadge } from '@/components/dashboard/primitives'
import { createSupabaseServerClient } from '@/lib/supabase-server'

export default async function AdminOverviewPage() {
  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase
    .from('complaints')
    .select('id, reference_code, title, description, status, created_at, parks(name), profiles(full_name)')
    .order('created_at', { ascending: false })

  const complaints = data ?? []
  const total = complaints.length
  const open = complaints.filter((complaint) => complaint.status !== 'resolved').length
  const resolved = complaints.filter((complaint) => complaint.status === 'resolved').length

  return (
    <>
      <PageHeader title="Operations overview" description="Real citizen complaints and resolution progress across Bengaluru parks." />

      {error && (
        <p className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Complaint records are temporarily unavailable.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Reports" value={total} icon={ClipboardList} />
        <StatCard label="Open Reports" value={open} icon={Clock} />
        <StatCard label="Resolved Reports" value={resolved} icon={CheckCircle2} />
      </div>

      <Panel
        title="Recent Citizen Complaints"
        action={<Link href="/admin/complaints" className="text-sm font-medium text-primary hover:underline">View all</Link>}
      >
        {complaints.length === 0 ? (
          <p className="text-sm text-muted-foreground">No citizen complaints have been submitted yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Issue</th>
                  <th className="p-3">Park</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {complaints.slice(0, 8).map((complaint) => {
                  const row = complaint as {
                    id: string
                    reference_code: string | null
                    title: string
                    status: 'submitted' | 'under_review' | 'assigned' | 'in_progress' | 'resolved' | 'rejected'
                    created_at: string
                    parks: { name: string } | { name: string }[] | null
                  }
                  const park = Array.isArray(row.parks) ? row.parks[0] : row.parks
                  return (
                    <tr key={row.id} className="border-t">
                      <td className="p-3 font-mono text-xs">{row.reference_code ?? row.id.slice(0, 8)}</td>
                      <td className="p-3 font-medium">{row.title}</td>
                      <td className="p-3 text-muted-foreground">{park?.name ?? 'Unknown park'}</td>
                      <td className="p-3"><StatusBadge status={row.status} /></td>
                      <td className="p-3 text-muted-foreground">{row.created_at.slice(0, 10)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  )
}
