import Image from 'next/image'
import { Check } from 'lucide-react'
import { SectionHeading } from './section-heading'

const CITIZEN = [
  'Report an issue in under a minute',
  'Transparent, real-time status tracking',
  'Discover parks and their amenities nearby',
  'See the impact of your reports',
]

const MUNICIPAL = [
  'Prioritise work by AI-assessed severity',
  'Reduce duplicate handling and wasted visits',
  'Plan budgets with predictive maintenance',
  'Verified, auditable repair records',
]

function BenefitList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-lg font-semibold">{title}</h3>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-sm leading-relaxed">
            <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success/20 text-primary">
              <Check className="size-3" aria-hidden="true" />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Benefits() {
  return (
    <section className="bg-secondary/50 py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:px-6 lg:grid-cols-2 lg:gap-20">
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-xl sm:aspect-[4/3] lg:aspect-[4/5]">
          <Image
            src="/images/park-path.png"
            alt="A calm tree-lined pathway in a well-maintained public park"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col gap-10">
          <SectionHeading
            eyebrow="Benefits"
            title="Better for residents. Smarter for cities."
            description="PARKORA turns scattered complaints into structured, actionable data that everyone can trust."
          />
          <div className="grid gap-8 sm:grid-cols-2">
            <BenefitList title="For citizens" items={CITIZEN} />
            <BenefitList title="For municipalities" items={MUNICIPAL} />
          </div>
        </div>
      </div>
    </section>
  )
}
