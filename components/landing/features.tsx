import { Activity, Copy, HeartPulse, ScanSearch, ShieldCheck } from 'lucide-react'
import { SectionHeading } from './section-heading'
import { cn } from '@/lib/utils'

const FEATURES = [
  {
    icon: ScanSearch,
    title: 'AI image analysis',
    body: 'Photos are classified by issue type and severity so urgent hazards rise to the top automatically.',
    wide: true,
  },
  {
    icon: Copy,
    title: 'Duplicate detection',
    body: 'Similar reports from the same area are grouped, keeping queues clean.',
  },
  {
    icon: Activity,
    title: 'Predictive maintenance',
    body: 'Historical patterns forecast which assets are likely to fail next.',
  },
  {
    icon: HeartPulse,
    title: 'Park health scores',
    body: 'A single, explainable score for every park combines open issues, response times and asset condition.',
  },
  {
    icon: ShieldCheck,
    title: 'AI repair verification',
    body: 'Before-and-after photos are compared to confirm the job was completed properly before closing a case.',
    wide: true,
  },
]

export function Features() {
  return (
    <section id="features" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 md:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="AI-powered features"
            title="Intelligence built into every step"
            description="Powered by Google Gemini on the server, so data and keys never leave the secure backend."
          />
          <p className="font-mono text-xs text-muted-foreground">AI features roll out in Phase 3</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {FEATURES.map((f) => (
            <li
              key={f.title}
              className={cn(
                'group flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-sm transition-shadow hover:shadow-md',
                f.wide && 'md:col-span-2',
              )}
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <f.icon className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
