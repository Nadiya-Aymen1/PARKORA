import type { LucideIcon } from 'lucide-react'
import { Construction } from 'lucide-react'
import { DemoDataBadge, IntegrationNotice } from '@/components/shared/status-notices'
import type { IntegrationKey } from '@/lib/integrations'
import type { ComplaintStatus, Severity, TaskStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

export function PageHeader({
  title,
  description,
  demo,
  actions,
}: {
  title: string
  description?: string
  demo?: boolean
  actions?: React.ReactNode
}) {
  return (
    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-balance md:text-3xl">{title}</h1>
          {demo && <DemoDataBadge />}
        </div>
        {description && <p className="max-w-2xl leading-relaxed text-pretty text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
}: {
  title?: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <section className={cn('flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm md:p-6', className)}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            {title && <h2 className="font-semibold">{title}</h2>}
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string
  value: string | number
  hint?: string
  icon: LucideIcon
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <p className="text-3xl font-bold tracking-tight tabular-nums">{value}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

const STATUS_STYLES: Record<ComplaintStatus | TaskStatus, { label: string; className: string }> = {
  submitted: { label: 'Submitted', className: 'bg-muted text-foreground' },
  under_review: { label: 'Under review', className: 'bg-info/15 text-info' },
  assigned: { label: 'Assigned', className: 'bg-info/15 text-info' },
  pending: { label: 'Pending', className: 'bg-muted text-foreground' },
  in_progress: { label: 'In progress', className: 'bg-warning/20 text-warning-foreground dark:text-warning' },
  resolved: { label: 'Resolved', className: 'bg-success/20 text-primary dark:text-success' },
  completed: { label: 'Completed', className: 'bg-success/20 text-primary dark:text-success' },
  rejected: { label: 'Rejected', className: 'bg-destructive/15 text-destructive' },
}

export function StatusBadge({ status }: { status: ComplaintStatus | TaskStatus }) {
  const s = STATUS_STYLES[status]
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', s.className)}>
      {s.label}
    </span>
  )
}

const SEVERITY_STYLES: Record<Severity, string> = {
  low: 'bg-muted-foreground',
  medium: 'bg-warning',
  high: 'bg-[oklch(0.65_0.18_45)]',
  critical: 'bg-destructive',
}

export function SeverityIndicator({ severity }: { severity: Severity }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize">
      <span className={cn('size-2 rounded-full', SEVERITY_STYLES[severity])} aria-hidden="true" />
      {severity}
    </span>
  )
}

export function HealthMeter({ score }: { score: number }) {
  const tone = score >= 80 ? 'bg-success' : score >= 65 ? 'bg-warning' : 'bg-destructive'
  return (
    <div className="flex items-center gap-2">
      <div
        className="h-1.5 w-20 overflow-hidden rounded-full bg-muted"
        role="meter"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Park health score"
      >
        <div className={cn('h-full rounded-full', tone)} style={{ width: `${score}%` }} />
      </div>
      <span className="font-mono text-xs font-semibold tabular-nums">{score}</span>
    </div>
  )
}

export function ComingSoon({
  icon: Icon = Construction,
  title,
  description,
  capabilities,
  integration,
}: {
  icon?: LucideIcon
  title: string
  description: string
  capabilities: string[]
  integration: IntegrationKey
}) {
  return (
    <div className="flex flex-col gap-6 rounded-2xl border bg-card p-6 shadow-sm md:p-8">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1.5">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="max-w-2xl leading-relaxed text-muted-foreground">{description}</p>
        </div>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {capabilities.map((c) => (
          <li key={c} className="rounded-xl border border-dashed bg-muted/40 px-4 py-3 text-sm">
            {c}
          </li>
        ))}
      </ul>
      <IntegrationNotice integration={integration} />
    </div>
  )
}
