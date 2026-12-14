import type { Metadata } from 'next'
import { PageHeader, Panel } from '@/components/dashboard/primitives'
import { PredictionsList } from '@/components/dashboard/predictions-list'
import { IntegrationNotice } from '@/components/shared/status-notices'

export const metadata: Metadata = { title: 'Predictive maintenance' }

export default function AdminPredictivePage() {
  return (
    <>
      <PageHeader title="Predictive maintenance" description="Assets most likely to need attention soon." demo />
      <IntegrationNotice integration="gemini">Risk scores below are illustrative, not model output.</IntegrationNotice>
      <Panel>
        <PredictionsList />
      </Panel>
    </>
  )
}
