import type { Metadata } from 'next'
import { AppShell } from '@/components/dashboard/app-shell'

export const metadata: Metadata = { title: { default: 'Citizen Portal', template: '%s · Citizen · PARKORA' } }

export default function CitizenLayout({ children }: { children: React.ReactNode }) {
  return <AppShell portal="citizen">{children}</AppShell>
}
