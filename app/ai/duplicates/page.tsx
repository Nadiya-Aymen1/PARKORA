import type { Metadata } from 'next'
import { Copy } from 'lucide-react'
import { ComingSoon, PageHeader } from '@/components/dashboard/primitives'

export const metadata: Metadata = { title: 'Duplicate detection' }

export default function DuplicatesPage() {
  return (
    <>
      <PageHeader title="Duplicate detection" description="Spot reports that describe the same problem." />
      <ComingSoon
        icon={Copy}
        title="Duplicate clustering"
        description="Reports are compared by location, text and photo similarity so crews fix each problem once."
        capabilities={['Location proximity matching', 'Text and image similarity', 'One-click merge suggestions', 'Reporter notifications on merge']}
        integration="gemini"
      />
    </>
  )
}
