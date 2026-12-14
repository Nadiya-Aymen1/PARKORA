import { MapPin } from 'lucide-react'
import type { Park } from '@/lib/types'
import { HealthMeter } from './primitives'

export function ParksGrid({ parks }: { parks: Park[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {parks.map((p) => (
        <li key={p.id} className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm">
          <div className="flex flex-col gap-1">
            <h2 className="font-semibold">{p.name}</h2>
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="size-3.5" aria-hidden="true" />
              {p.district} district · {p.areaHectares} ha
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {p.amenities.map((a) => (
              <span key={a} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-secondary-foreground">
                {a}
              </span>
            ))}
          </div>
          <div className="mt-auto flex items-center justify-between border-t pt-4">
            <HealthMeter score={p.healthScore} />
            <span className="text-xs text-muted-foreground">{p.openIssues} open issues</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
