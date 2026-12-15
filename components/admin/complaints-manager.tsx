'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Panel, StatusBadge } from '@/components/dashboard/primitives'
import { createSupabaseBrowserClient } from '@/lib/supabase'

export interface AdminComplaintRow {
  id: string
  reference_code: string | null
  title: string
  description: string
  status: 'submitted' | 'under_review' | 'assigned' | 'in_progress' | 'resolved' | 'rejected'
  created_at: string
  park_name: string
  citizen_name: string
  photo_paths: string[]
  photo_urls: string[]
}

const STATUS_OPTIONS: AdminComplaintRow['status'][] = [
  'submitted',
  'under_review',
  'assigned',
  'resolved',
]

export function ComplaintsManager({ complaints }: { complaints: AdminComplaintRow[] }) {
  const router = useRouter()
  const [rows, setRows] = useState(complaints)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  async function updateStatus(complaintId: string, status: AdminComplaintRow['status']) {
    setUpdatingId(complaintId)
    setMessage(null)

    try {
      const supabase = createSupabaseBrowserClient()
      const { error } = await supabase
        .from('complaints')
        .update({ status })
        .eq('id', complaintId)

      if (error) throw error

      setRows((current) => current.map((row) => row.id === complaintId ? { ...row, status } : row))
      setMessage({ type: 'success', text: 'Complaint status updated successfully.' })
      router.refresh()
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'The complaint status could not be updated.',
      })
    } finally {
      setUpdatingId(null)
    }
  }

  const selected = rows.find((row) => row.id === selectedId) ?? null

  return (
    <div className="grid gap-6">
      {message && (
        <p
          role="status"
          className={message.type === 'success'
            ? 'rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success'
            : 'rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive'}
        >
          {message.text}
        </p>
      )}

      <Panel title="All Citizen Complaints">
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No citizen complaints have been submitted yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Issue</th>
                  <th className="p-3">Park</th>
                  <th className="p-3">Citizen</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t align-top">
                    <td className="p-3 font-mono text-xs">{row.reference_code ?? row.id.slice(0, 8)}</td>
                    <td className="max-w-52 p-3">
                      <p className="font-medium">{row.title}</p>
                    </td>
                    <td className="p-3 text-muted-foreground">{row.park_name}</td>
                    <td className="p-3 text-muted-foreground">{row.citizen_name}</td>
                    <td className="p-3 text-muted-foreground">{row.created_at.slice(0, 10)}</td>
                    <td className="p-3"><StatusBadge status={row.status} /></td>
                    <td className="p-3">
                      <Button type="button" variant="outline" size="sm" onClick={() => setSelectedId(row.id)}>View</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {selected && (
        <Panel title={`Complaint ${selected.reference_code ?? selected.id.slice(0, 8)}`}>
          <div className="grid gap-4">
            <div className="grid gap-2 text-sm">
              <p><span className="font-medium">Issue:</span> {selected.title}</p>
              <p><span className="font-medium">Description:</span> {selected.description}</p>
              <p><span className="font-medium">Park:</span> {selected.park_name}</p>
              <p><span className="font-medium">Citizen:</span> {selected.citizen_name}</p>
              <p><span className="font-medium">Submitted:</span> {selected.created_at.slice(0, 10)}</p>
            </div>

            {selected.photo_urls.length > 0 && (
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium">Uploaded photographs</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {selected.photo_urls.map((photoUrl) => (
                    <img
                      key={photoUrl}
                      src={photoUrl}
                      alt={`Complaint photograph for ${selected.reference_code ?? selected.id.slice(0, 8)}`}
                      className="h-56 w-full rounded-xl border object-cover"
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 sm:max-w-sm">
              <label htmlFor="complaint-status" className="text-sm font-medium">Update status</label>
              <select
                id="complaint-status"
                className="h-10 rounded-lg border border-input bg-transparent px-3 text-sm"
                value={selected.status}
                disabled={updatingId === selected.id}
                onChange={(event) => updateStatus(selected.id, event.target.value as AdminComplaintRow['status'])}
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>{STATUS_LABELS[status]}</option>
                ))}
              </select>
            </div>
          </div>
        </Panel>
      )}
    </div>
  )
}

const STATUS_LABELS: Record<AdminComplaintRow['status'], string> = {
  submitted: 'Submitted',
  under_review: 'Under Review',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
}
