import type { Metadata } from 'next'
import { Camera } from 'lucide-react'
import { ComingSoon, PageHeader } from '@/components/dashboard/primitives'

export const metadata: Metadata = { title: 'Submit repairs' }

export default function WorkerSubmissionsPage() {
  return (
    <>
      <PageHeader title="Submit repairs" description="Close out jobs with photo evidence." />
      <ComingSoon
        icon={Camera}
        title="Repair submissions"
        description="Upload before and after photos when a job is done. AI verifies the repair before it reaches the admin."
        capabilities={[
          'Before and after photo upload',
          'Automatic AI repair verification',
          'Materials and time logging',
          'Instant citizen notification on approval',
        ]}
        integration="supabase"
      />
    </>
  )
}
