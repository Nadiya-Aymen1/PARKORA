import { BadgeCheck, Camera, Route, ScanSearch } from 'lucide-react'
import { SectionHeading } from './section-heading'

const STEPS = [
  { icon: Camera, title: 'Report', body: 'A citizen snaps a photo of the issue and PARKORA captures the park and location.' },
  { icon: ScanSearch, title: 'Analyse', body: 'AI classifies the problem, estimates severity and flags likely duplicates.' },
  { icon: Route, title: 'Dispatch', body: 'Administrators approve and assign the job to the right crew with a due date.' },
  { icon: BadgeCheck, title: 'Verify', body: 'Crews upload after-photos and AI checks the repair before the case is closed.' },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-secondary/50 py-20 md:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-14 px-4 md:px-6">
        <SectionHeading
          align="center"
          eyebrow="How it works"
          title="From a photo to a verified repair in four steps"
        />
        <ol className="relative grid gap-6 md:grid-cols-4">
          <div aria-hidden="true" className="absolute top-7 right-[12%] left-[12%] hidden h-px bg-primary/20 md:block" />
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative flex flex-col items-center gap-4 text-center">
              <span className="relative flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                <step.icon className="size-6" aria-hidden="true" />
                <span className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border-2 border-background bg-success font-mono text-[11px] font-bold text-success-foreground">
                  {i + 1}
                </span>
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
