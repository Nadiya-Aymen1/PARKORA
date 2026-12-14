import type { Metadata } from 'next'
import { PageHeader } from '@/components/dashboard/primitives'
import { WorkerManagement, type AdminAssignment, type AdminComplaint, type AdminWorker } from '@/components/admin/worker-management'
import { createSupabaseServerClient } from '@/lib/supabase-server'

export const metadata: Metadata = { title: 'Worker management' }

export default async function WorkersPage() {
  const supabase = await createSupabaseServerClient()

  const [{ data: workerRows }, { data: complaintRows }, { data: assignmentRows }] = await Promise.all([
    supabase.from('maintenance_workers').select('*').order('name'),
    supabase.from('complaints').select('id, reference_code, title, status, parks(name)').in('status', ['submitted', 'under_review', 'assigned', 'in_progress']).order('created_at', { ascending: false }),
    supabase
      .from('worker_assignments')
      .select('id, complaint_id, maintenance_worker_id, status, notes, completion_notes, proof_photo_paths, complaints(reference_code, title), maintenance_workers(name)')
      .order('created_at', { ascending: false }),
  ])

  const workers = (workerRows ?? []) as AdminWorker[]

  const complaints: AdminComplaint[] = (complaintRows ?? []).map((row) => {
    const item = row as { id: string; reference_code: string; title: string; status: AdminComplaint['status']; parks: { name: string } | { name: string }[] | null }
    const park = Array.isArray(item.parks) ? item.parks[0] : item.parks
    return { id: item.id, reference_code: item.reference_code, title: item.title, status: item.status, park_name: park?.name ?? null }
  })

  const assignments: AdminAssignment[] = (assignmentRows ?? []).map((row) => {
    const item = row as {
      id: string
      complaint_id: string
      maintenance_worker_id: string | null
      status: AdminAssignment['status']
      notes: string | null
      completion_notes: string | null
      proof_photo_paths: string[] | null
      complaints: { reference_code: string; title: string } | { reference_code: string; title: string }[] | null
      maintenance_workers: { name: string } | { name: string }[] | null
    }
    const complaint = Array.isArray(item.complaints) ? item.complaints[0] : item.complaints
    const worker = Array.isArray(item.maintenance_workers) ? item.maintenance_workers[0] : item.maintenance_workers

    return {
      id: item.id,
      complaint_id: item.complaint_id,
      maintenance_worker_id: item.maintenance_worker_id,
      status: item.status,
      notes: item.notes,
      completion_notes: item.completion_notes,
      proof_photo_paths: item.proof_photo_paths ?? [],
      complaint_reference: complaint?.reference_code ?? '',
      complaint_title: complaint?.title ?? '',
      worker_name: worker?.name ?? 'Unassigned',
    }
  })

  return (
    <>
      <PageHeader title="Worker management" description="Add maintenance workers, assign complaints, and track task progress." />
      <WorkerManagement initialWorkers={workers} complaints={complaints} initialAssignments={assignments} />
    </>
  )
}
