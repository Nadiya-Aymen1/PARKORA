import type { Metadata } from 'next'
import { PageHeader, Panel } from '@/components/dashboard/primitives'
import { PredictionsList } from '@/components/dashboard/predictions-list'
import { IntegrationNotice } from '@/components/shared/status-notices'

export const metadata: Metadata = { title: 'Predictive maintenance' }

export default function AiPredictivePage() {
  return (
    <>
      <PageHeader title="Predictive maintenance" description="Forecasted asset failures ranked by risk." demo />
      <IntegrationNotice integration="gemini">Risk scores below are illustrative, not model output.</IntegrationNotice>
      <Panel>
        <PredictionsList />
      </Panel>
    </>
  )
}
