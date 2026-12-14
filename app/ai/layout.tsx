import type { Metadata } from 'next'
import { AppShell } from '@/components/dashboard/app-shell'

export const metadata: Metadata = { title: { default: 'AI Intelligence Centre', template: '%s · AI · PARKORA' } }

export default function AiLayout({ children }: { children: React.ReactNode }) {
  return <AppShell portal="ai">{children}</AppShell>
}
