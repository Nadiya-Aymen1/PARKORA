import Link from 'next/link'
import { Activity, Copy, ScanSearch, ShieldCheck, TrendingUp } from 'lucide-react'
import { PageHeader, Panel } from '@/components/dashboard/primitives'
import { PredictionsList } from '@/components/dashboard/predictions-list'
import { IntegrationNotice } from '@/components/shared/status-notices'

const MODULES = [
  { href: '/ai/image-analysis', label: 'Image analysis', description: 'Classify issues and severity from citizen photos.', icon: ScanSearch },
  { href: '/ai/duplicates', label: 'Duplicate detection', description: 'Group reports describing the same problem.', icon: Copy },
  { href: '/ai/predictive', label: 'Predictive maintenance', description: 'Forecast asset failures before they happen.', icon: TrendingUp },
  { href: '/ai/health', label: 'Park health score', description: 'One score per park from all signals.', icon: Activity },
  { href: '/ai/verification', label: 'Repair verification', description: 'Compare before/after photos to confirm fixes.', icon: ShieldCheck },
]

export default function AiOverviewPage() {
  return (
    <>
      <PageHeader title="AI Intelligence Centre" description="Models that triage, predict and verify park maintenance." />
      <IntegrationNotice integration="gemini">AI modules are not active yet. Results shown are illustrative.</IntegrationNotice>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {MODULES.map((m) => (
          <li key={m.href}>
            <Link
              href={m.href}
              className="flex h-full flex-col gap-3 rounded-2xl border bg-card p-5 shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <m.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="font-semibold">{m.label}</span>
              <span className="text-sm leading-relaxed text-muted-foreground">{m.description}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Panel title="Highest-risk assets">
        <PredictionsList />
      </Panel>
    </>
  )
}
