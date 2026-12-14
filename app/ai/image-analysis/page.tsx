import type { Metadata } from 'next'
import { ScanSearch } from 'lucide-react'
import { ComingSoon, PageHeader } from '@/components/dashboard/primitives'

export const metadata: Metadata = { title: 'Image analysis' }

export default function ImageAnalysisPage() {
  return (
    <>
      <PageHeader title="Image analysis" description="Automatic issue classification from citizen photos." />
      <ComingSoon
        icon={ScanSearch}
        title="Vision triage"
        description="Each uploaded photo will be classified by category and severity, with a confidence score."
        capabilities={['Issue category detection', 'Severity estimation', 'Safety hazard flagging', 'Confidence scores for review']}
        integration="gemini"
      />
    </>
  )
}
