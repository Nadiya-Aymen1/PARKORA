import type { Metadata } from 'next'
import { AppShell } from '@/components/dashboard/app-shell'

export const metadata: Metadata = { title: { default: 'Administrator', template: '%s · Admin · PARKORA' } }

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AppShell portal="admin">{children}</AppShell>
}
