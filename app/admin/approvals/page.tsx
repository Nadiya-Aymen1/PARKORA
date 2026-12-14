import type { Metadata } from 'next'
import { FileCheck2 } from 'lucide-react'
import { ComingSoon, PageHeader } from '@/components/dashboard/primitives'

export const metadata: Metadata = { title: 'Pending approvals' }

export default function ApprovalsPage() {
  return (
    <>
      <PageHeader title="Pending approvals" description="Review new reports and completed repairs before they move forward." />
      <ComingSoon
        icon={FileCheck2}
        title="Approval queue"
        description="New complaints and crew repair submissions will queue here for review, with AI-suggested decisions."
        capabilities={[
          'Approve or reject incoming citizen reports',
          'Merge reports flagged as duplicates',
          'Sign off repairs with before/after photos',
          'Full audit trail of every decision',
        ]}
        integration="supabase"
      />
    </>
  )
}
