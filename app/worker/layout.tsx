import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

export const metadata: Metadata = { title: { default: 'Maintenance Crew', template: '%s · Crew · PARKORA' } }

export default function WorkerLayout({ children }: { children: React.ReactNode }) {
  redirect('/admin')
}
