import { SectionHeading } from './section-heading'

const GOALS = [
  { number: 11, title: 'Sustainable Cities and Communities', body: 'Safe, inclusive and accessible green public spaces for everyone.' },
  { number: 3, title: 'Good Health and Well-being', body: 'Well-kept parks encourage exercise, recreation and mental well-being.' },
  { number: 13, title: 'Climate Action', body: 'Healthy urban greenery helps cool cities and absorb carbon.' },
  { number: 15, title: 'Life on Land', body: 'Proactive care protects trees, habitats and urban biodiversity.' },
]

export function Sustainability() {
  return (
    <section id="sustainability" className="scroll-mt-20 bg-primary py-20 text-primary-foreground md:py-28">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 md:px-6">
        <div className="flex max-w-2xl flex-col gap-3">
          <p className="text-sm font-semibold tracking-wide text-success uppercase">Sustainability</p>
          <h2 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
            Aligned with the UN Sustainable Development Goals
          </h2>
          <p className="text-lg leading-relaxed text-pretty opacity-80">
            Every repair logged and every hazard prevented contributes to greener, healthier and more resilient cities.
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GOALS.map((g) => (
            <li key={g.number} className="flex flex-col gap-4 rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 p-6">
              <span className="font-mono text-sm font-semibold text-success">SDG {g.number}</span>
              <h3 className="text-lg leading-snug font-semibold">{g.title}</h3>
              <p className="text-sm leading-relaxed opacity-75">{g.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

