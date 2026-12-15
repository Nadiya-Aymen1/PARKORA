import type { Metadata } from 'next'
import { PageHeader } from '@/components/dashboard/primitives'
import { ComplaintsManager, type AdminComplaintRow } from '@/components/admin/complaints-manager'
import { createSupabaseServerClient } from '@/lib/supabase-server'

export const metadata: Metadata = { title: 'Complaints' }

export default async function AdminComplaintsPage() {
  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase
    .from('complaints')
    .select('id, reference_code, title, description, status, created_at, photo_paths, parks(name), profiles(full_name)')
    .order('created_at', { ascending: false })

  const complaints: AdminComplaintRow[] = await Promise.all((data ?? []).map(async (row) => {
    const complaint = row as {
      id: string
      reference_code: string | null
      title: string
      description: string
      status: AdminComplaintRow['status']
      created_at: string
      photo_paths: string[] | null
      parks: { name: string } | { name: string }[] | null
      profiles: { full_name: string | null } | { full_name: string | null }[] | null
    }
    const park = Array.isArray(complaint.parks) ? complaint.parks[0] : complaint.parks
    const profile = Array.isArray(complaint.profiles) ? complaint.profiles[0] : complaint.profiles
    const photoPaths = complaint.photo_paths ?? []
    const photoUrls = (
      await Promise.all(photoPaths.map(async (photoPath) => {
        const { data: signed } = await supabase.storage
          .from('complaint-photos')
          .createSignedUrl(photoPath, 3600)
        return signed?.signedUrl ?? null
      }))
    ).filter((url): url is string => Boolean(url))

    return {
      id: complaint.id,
      reference_code: complaint.reference_code,
      title: complaint.title,
      description: complaint.description,
      status: complaint.status,
      created_at: complaint.created_at,
      park_name: park?.name ?? 'Unknown park',
      citizen_name: profile?.full_name?.trim() || 'Citizen',
      photo_paths: photoUrls,
      photo_urls: photoUrls,
    }
  }))

  return (
    <>
      <PageHeader title="Complaints" description="View citizen reports and update complaint status." />
      {error && (
        <p className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          Complaint records are temporarily unavailable.
        </p>
      )}
      <ComplaintsManager complaints={complaints} />
    </>
  )
}
