import type { Metadata } from 'next'
import { ShieldCheck } from 'lucide-react'
import { ComingSoon, PageHeader } from '@/components/dashboard/primitives'

export const metadata: Metadata = { title: 'Repair verification' }

export default function VerificationPage() {
  return (
    <>
      <PageHeader title="Repair verification" description="Confirm repairs from before and after photos." />
      <ComingSoon
        icon={ShieldCheck}
        title="Photo verification"
        description="Crew submissions are compared against the original report to confirm the issue is actually fixed."
        capabilities={['Before/after comparison', 'Pass, fail or needs-review verdicts', 'Fraud and reuse detection', 'Feeds park health scores']}
        integration="gemini"
      />
    </>
  )
}
