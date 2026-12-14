import { FlaskConical, PlugZap } from 'lucide-react'
import { INTEGRATIONS, type IntegrationKey } from '@/lib/integrations'
import { cn } from '@/lib/utils'

export function DemoDataBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-warning/40 bg-warning/15 px-2 py-0.5 font-mono text-[11px] font-medium tracking-wide text-warning-foreground uppercase dark:text-warning',
        className,
      )}
    >
      <FlaskConical className="size-3" aria-hidden="true" />
      Demo data
    </span>
  )
}

export function IntegrationNotice({
  integration,
  children,
  className,
}: {
  integration: IntegrationKey
  children?: React.ReactNode
  className?: string
}) {
  const info = INTEGRATIONS[integration]
  if (info.configured) return null

  return (
    <div
      role="status"
      className={cn(
        'flex items-start gap-3 rounded-xl border border-dashed border-primary/30 bg-secondary/60 p-4 text-sm',
        className,
      )}
    >
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <PlugZap className="size-4" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="font-medium text-foreground">
          {info.name} is not connected yet
          <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">{info.phase}</span>
        </p>
        <p className="leading-relaxed text-muted-foreground">
          {children ?? `${info.purpose} will be enabled once ${info.name} is configured and tested.`}
        </p>
      </div>
    </div>
  )
}
