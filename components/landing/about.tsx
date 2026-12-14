import { Building2, HardHat, Users } from 'lucide-react'
import { SectionHeading } from './section-heading'

const ROLES = [
  {
    icon: Users,
    title: 'Citizens',
    body: 'Report broken benches, faulty lights or litter in seconds with a photo and location — then follow every update until it is fixed.',
  },
  {
    icon: Building2,
    title: 'Municipalities',
    body: 'See the condition of every park in one operations view, prioritise by severity and plan budgets with predictive insight.',
  },
  {
    icon: HardHat,
    title: 'Maintenance crews',
    body: 'Receive clear, prioritised jobs on any device and submit before-and-after evidence that closes the loop automatically.',
  },
]

export function About() {
  return (
    <section id="about" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 md:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <SectionHeading
          eyebrow="About PARKORA"
          title="One shared platform for the people who use, run and repair city parks."
          description="Public parks are some of a city's most valued assets, yet issues are often reported late, tracked on paper and fixed without verification. PARKORA brings structure, transparency and intelligence to the whole lifecycle."
        />
        <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          {ROLES.map((role) => (
            <li key={role.title} className="flex gap-4 rounded-2xl border bg-card p-6 shadow-sm">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <role.icon className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="font-semibold">{role.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{role.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
