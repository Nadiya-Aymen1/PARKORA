import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Camera, MapPin, Sparkles } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <Image
        src="/images/hero-park.png"
        alt="Aerial view of a lush public city park with walking paths and a pond"
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[oklch(0.18_0.04_160/0.92)] via-[oklch(0.2_0.04_160/0.7)] to-[oklch(0.2_0.04_160/0.15)]" />

      <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl items-center gap-12 px-4 py-20 md:px-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex max-w-2xl flex-col gap-6 text-[oklch(0.97_0.01_150)]">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[oklch(1_0_0/0.2)] bg-[oklch(1_0_0/0.08)] px-3 py-1 text-xs font-medium backdrop-blur">
            <Sparkles className="size-3.5 text-success" aria-hidden="true" />
            AI-powered smart park platform
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Smarter Parks. <span className="text-success">Greener Cities.</span> Better Communities.
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-pretty text-[oklch(0.9_0.02_150)]">
            PARKORA connects citizens, municipal teams and maintenance crews in one platform — using AI to detect
            issues from photos, predict failures before they happen and verify every repair.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/register" className={cn(buttonVariants({ size: 'lg' }), 'h-11 bg-success px-5 text-success-foreground hover:bg-success/90')}>
              Get started
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/citizen/parks"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'h-11 border-[oklch(1_0_0/0.3)] bg-[oklch(1_0_0/0.06)] px-5 text-[oklch(0.97_0.01_150)] backdrop-blur hover:bg-[oklch(1_0_0/0.14)] hover:text-[oklch(0.97_0.01_150)] dark:border-[oklch(1_0_0/0.3)] dark:bg-[oklch(1_0_0/0.06)]',
              )}
            >
              <MapPin className="size-4" aria-hidden="true" />
              Explore parks
            </Link>
          </div>
        </div>

        <HeroPreviewCard />
      </div>
    </section>
  )
}

function HeroPreviewCard() {
  return (
    <figure className="hidden w-full max-w-sm justify-self-end rounded-2xl border border-[oklch(1_0_0/0.18)] bg-card/90 p-5 shadow-2xl backdrop-blur-xl lg:flex lg:flex-col lg:gap-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Issue report</p>
        <span className="font-mono text-[10px] tracking-wide text-muted-foreground uppercase">Illustrative preview</span>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
        <Image src="/images/park-maintenance.png" alt="" fill sizes="384px" className="object-cover" />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-md bg-background/90 px-2 py-1 text-xs font-medium">
          <Camera className="size-3" aria-hidden="true" />
          Photo attached
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex flex-col gap-0.5 rounded-lg bg-muted p-3">
          <dt className="text-xs text-muted-foreground">Category</dt>
          <dd className="font-medium">Damaged bench</dd>
        </div>
        <div className="flex flex-col gap-0.5 rounded-lg bg-muted p-3">
          <dt className="text-xs text-muted-foreground">Severity</dt>
          <dd className="font-medium text-warning-foreground dark:text-warning">Medium</dd>
        </div>
      </dl>
      <figcaption className="text-xs leading-relaxed text-muted-foreground">
        How a citizen report will look once AI triage is enabled.
      </figcaption>
    </figure>
  )
}
