'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Panel, StatusBadge } from '@/components/dashboard/primitives'
import { createSupabaseBrowserClient } from '@/lib/supabase'

export interface AdminWorker {
  id: string
  name: string
  specialty: string
  phone: string | null
  email: string | null
  status: 'available' | 'on_job' | 'off_duty'
  active_tasks: number
  completed_this_month: number
}

export interface AdminComplaint {
  id: string
  reference_code: string
  title: string
  status: 'submitted' | 'under_review' | 'assigned' | 'in_progress' | 'resolved' | 'rejected'
  park_name: string | null
}

export interface AdminAssignment {
  id: string
  complaint_id: string
  maintenance_worker_id: string | null
  status: 'assigned' | 'accepted' | 'in_progress' | 'completed' | 'cancelled'
  notes: string | null
  completion_notes: string | null
  proof_photo_paths: string[]
  complaint_reference: string
  complaint_title: string
  worker_name: string
}

const selectClass = 'h-10 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none'

export function WorkerManagement({
  initialWorkers,
  complaints,
  initialAssignments,
}: {
  initialWorkers: AdminWorker[]
  complaints: AdminComplaint[]
  initialAssignments: AdminAssignment[]
}) {
  const router = useRouter()
  const [workers, setWorkers] = useState(initialWorkers)
  const [assignments, setAssignments] = useState(initialAssignments)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [saving, setSaving] = useState(false)

  async function addWorker(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setMessage(null)

    const form = new FormData(event.currentTarget)
    const supabase = createSupabaseBrowserClient()

    try {
      const { data, error } = await supabase
        .from('maintenance_workers')
        .insert({
          name: String(form.get('worker_name') ?? '').trim(),
          specialty: String(form.get('specialty') ?? '').trim(),
          phone: String(form.get('phone') ?? '').trim() || null,
          email: String(form.get('worker_email') ?? '').trim() || null,
          status: 'available',
        })
        .select('*')
        .single()

      if (error) throw error
      setWorkers((current) => [data as AdminWorker, ...current])
      event.currentTarget.reset()
      setMessage({ type: 'success', text: `${data.name} was added as a maintenance worker.` })
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Worker could not be added.' })
    } finally {
      setSaving(false)
    }
  }

  async function updateWorkerStatus(workerId: string, status: AdminWorker['status']) {
    setSaving(true)
    setMessage(null)

    try {
      const supabase = createSupabaseBrowserClient()
      const { error } = await supabase
        .from('maintenance_workers')
        .update({ status })
        .eq('id', workerId)

      if (error) throw error
      setWorkers((current) => current.map((worker) => worker.id === workerId ? { ...worker, status } : worker))
      setMessage({ type: 'success', text: 'Worker status updated.' })
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Worker status could not be updated.' })
    } finally {
      setSaving(false)
    }
  }

  async function assignComplaint(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setMessage(null)

    const form = new FormData(event.currentTarget)
    const complaintId = String(form.get('complaint_id') ?? '')
    const workerId = String(form.get('maintenance_worker_id') ?? '')

    try {
      const supabase = createSupabaseBrowserClient()
      const { data: userData, error: userError } = await supabase.auth.getUser()
      if (userError || !userData.user) throw new Error('Please sign in again.')

      const { data, error } = await supabase
        .from('worker_assignments')
        .insert({
          complaint_id: complaintId,
          maintenance_worker_id: workerId,
          worker_id: null,
          assigned_by: userData.user.id,
          status: 'assigned',
          notes: String(form.get('notes') ?? '').trim() || null,
        })
        .select('id, complaint_id, maintenance_worker_id, status, notes, completion_notes, proof_photo_paths')
        .single()

      if (error) throw error

      await supabase.from('complaints').update({ status: 'assigned' }).eq('id', complaintId)

      const complaint = complaints.find((item) => item.id === complaintId)
      const worker = workers.find((item) => item.id === workerId)
      setAssignments((current) => [{
        id: data.id,
        complaint_id: complaintId,
        maintenance_worker_id: workerId,
        status: data.status,
        notes: data.notes,
        completion_notes: data.completion_notes,
        proof_photo_paths: data.proof_photo_paths ?? [],
        complaint_reference: complaint?.reference_code ?? '',
        complaint_title: complaint?.title ?? '',
        worker_name: worker?.name ?? '',
      }, ...current])

      setMessage({ type: 'success', text: 'Complaint assigned to the worker.' })
      router.refresh()
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Assignment could not be created.' })
    } finally {
      setSaving(false)
    }
  }

  async function updateAssignment(
    assignment: AdminAssignment,
    status: 'assigned' | 'in_progress' | 'completed',
    completionNotes: string,
    photo?: File | null,
  ) {
    setSaving(true)
    setMessage(null)

    try {
      const supabase = createSupabaseBrowserClient()
      const proofPaths = [...assignment.proof_photo_paths]

      if (photo) {
        if (!['image/jpeg', 'image/png'].includes(photo.type)) throw new Error('Proof photo must be JPG or PNG.')
        if (photo.size > 10 * 1024 * 1024) throw new Error('Proof photo must be 10 MB or smaller.')

        const extension = photo.type === 'image/png' ? 'png' : 'jpg'
        const path = `admin/${assignment.maintenance_worker_id}/${assignment.id}/${crypto.randomUUID()}.${extension}`
        const { error: uploadError } = await supabase.storage
          .from('repair-photos')
          .upload(path, photo, { cacheControl: '3600', upsert: false, contentType: photo.type })
        if (uploadError) throw uploadError
        proofPaths.push(path)
      }

      const databaseStatus = status === 'assigned' ? 'assigned' : status === 'in_progress' ? 'in_progress' : 'completed'
      const { error } = await supabase
        .from('worker_assignments')
        .update({
          status: databaseStatus,
          completion_notes: completionNotes.trim() || null,
          proof_photo_paths: proofPaths,
        })
        .eq('id', assignment.id)

      if (error) throw error

      await supabase
        .from('complaints')
        .update({ status: status === 'completed' ? 'resolved' : status === 'in_progress' ? 'in_progress' : 'assigned' })
        .eq('id', assignment.complaint_id)

      setAssignments((current) => current.map((item) => item.id === assignment.id
        ? { ...item, status: databaseStatus, completion_notes: completionNotes.trim() || null, proof_photo_paths: proofPaths }
        : item))
      setMessage({ type: 'success', text: `Task marked ${status === 'assigned' ? 'Pending' : status === 'in_progress' ? 'In Progress' : 'Completed'}.` })
      router.refresh()
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Task could not be updated.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-6">
      {message && (
        <div role="status" className={message.type === 'success'
          ? 'rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success'
          : 'rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive'}>
          {message.text}
        </div>
      )}

      <Panel title="Add maintenance worker">
        <form className="grid gap-4 md:grid-cols-[1fr_1fr_1fr_1fr_auto]" onSubmit={addWorker}>
          <div className="flex flex-col gap-2"><Label>Full name</Label><Input name="worker_name" required /></div>
          <div className="flex flex-col gap-2"><Label>Specialty</Label><Input name="specialty" required placeholder="Electrical, plumbing…" /></div>
          <div className="flex flex-col gap-2"><Label>Phone</Label><Input name="phone" /></div>
          <div className="flex flex-col gap-2"><Label>Email</Label><Input name="worker_email" type="email" /></div>
          <Button type="submit" className="md:mt-[26px]" disabled={saving}>Add worker</Button>
        </form>
      </Panel>

      <Panel title="Maintenance workers">
        {workers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No maintenance workers have been added.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <Table>
              <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Specialty</TableHead><TableHead>Contact</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>{workers.map((worker) => (
                <TableRow key={worker.id}>
                  <TableCell className="font-medium">{worker.name}</TableCell>
                  <TableCell>{worker.specialty}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{worker.phone || worker.email || '—'}</TableCell>
                  <TableCell>
                    <select className={selectClass} value={worker.status} disabled={saving} onChange={(event) => updateWorkerStatus(worker.id, event.target.value as AdminWorker['status'])}>
                      <option value="available">Available</option>
                      <option value="on_job">On job</option>
                      <option value="off_duty">Off duty</option>
                    </select>
                  </TableCell>
                </TableRow>
              ))}</TableBody>
            </Table>
          </div>
        )}
      </Panel>

      <Panel title="Assign a complaint">
        <form className="grid gap-4 md:grid-cols-[1fr_1fr_2fr_auto]" onSubmit={assignComplaint}>
          <select name="complaint_id" required className={selectClass} defaultValue="">
            <option value="" disabled>Select complaint</option>
            {complaints.map((complaint) => <option key={complaint.id} value={complaint.id}>{complaint.reference_code} — {complaint.title}</option>)}
          </select>
          <select name="maintenance_worker_id" required className={selectClass} defaultValue="">
            <option value="" disabled>Select worker</option>
            {workers.map((worker) => <option key={worker.id} value={worker.id}>{worker.name}</option>)}
          </select>
          <Input name="notes" placeholder="Assignment notes" />
          <Button type="submit" disabled={saving || workers.length === 0 || complaints.length === 0}>Assign</Button>
        </form>
      </Panel>

      <Panel title="Assigned tasks">
        {assignments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No worker tasks have been assigned.</p>
        ) : (
          <div className="grid gap-4">
            {assignments.map((assignment) => (
              <TaskEditor key={assignment.id} assignment={assignment} saving={saving} onUpdate={updateAssignment} />
            ))}
          </div>
        )}
      </Panel>
    </div>
  )
}

function TaskEditor({ assignment, saving, onUpdate }: {
  assignment: AdminAssignment
  saving: boolean
  onUpdate: (assignment: AdminAssignment, status: 'assigned' | 'in_progress' | 'completed', notes: string, photo?: File | null) => Promise<void>
}) {
  const [status, setStatus] = useState<'assigned' | 'in_progress' | 'completed'>(assignment.status === 'in_progress' ? 'in_progress' : assignment.status === 'completed' ? 'completed' : 'assigned')
  const [notes, setNotes] = useState(assignment.completion_notes ?? '')
  const [photo, setPhoto] = useState<File | null>(null)

  return (
    <div className="grid gap-4 rounded-xl border p-4 md:grid-cols-[1.4fr_1fr_1fr]">
      <div className="flex flex-col gap-1">
        <p className="font-medium">{assignment.complaint_reference} · {assignment.complaint_title}</p>
        <p className="text-sm text-muted-foreground">Worker: {assignment.worker_name}</p>
        {assignment.notes && <p className="text-sm text-muted-foreground">Assignment note: {assignment.notes}</p>}
      </div>
      <div className="flex flex-col gap-2">
        <select className={selectClass} value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
          <option value="assigned">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <input type="file" accept="image/jpeg,image/png" onChange={(event) => setPhoto(event.target.files?.[0] ?? null)} className="text-xs" />
      </div>
      <div className="flex flex-col gap-2">
        <Textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Completion notes" />
        <Button type="button" size="sm" disabled={saving} onClick={() => onUpdate(assignment, status, notes, photo)}>Update task</Button>
      </div>
    </div>
  )
}
