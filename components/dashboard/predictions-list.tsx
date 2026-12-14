import { DEMO_PREDICTIONS } from '@/lib/demo-data'
import { cn } from '@/lib/utils'

export function PredictionsList() {
  return (
    <ul className="flex flex-col gap-3">
      {DEMO_PREDICTIONS.map((p) => {
        const tone = p.riskScore >= 80 ? 'bg-destructive' : p.riskScore >= 60 ? 'bg-warning' : 'bg-success'
        return (
          <li key={p.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <p className="font-medium">{p.asset}</p>
              <p className="text-sm text-muted-foreground">
                {p.parkName} · {p.reason}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <span className="text-xs text-muted-foreground">{p.predictedWindow}</span>
              <div className="flex items-center gap-2">
                <div className="h-2 w-24 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <div className={cn('h-full rounded-full', tone)} style={{ width: `${p.riskScore}%` }} />
                </div>
                <span className="w-16 font-mono text-xs font-semibold tabular-nums">{p.riskScore}% risk</span>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
