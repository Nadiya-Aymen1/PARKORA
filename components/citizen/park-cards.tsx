'use client'

import Image from 'next/image'
import Link from 'next/link'
import { MapPin } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { PrototypePark } from '@/lib/prototype-parks'

export function ParkCards({
  parks,
  selectedParkName,
  onSelect,
  reportLink = false,
}: {
  parks: PrototypePark[]
  selectedParkName?: string | null
  onSelect?: (park: PrototypePark) => void
  reportLink?: boolean
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {parks.map((park) => {
        const selected = selectedParkName === park.name

        const content = (
          <>
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-muted">
              <Image
                src={park.image}
                alt={`${park.name} park`}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <h3 className="font-semibold leading-tight">{park.name}</h3>
              <p className="flex items-start gap-1.5 text-sm leading-relaxed text-muted-foreground">
                <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {park.address}
              </p>
              {selected && (
                <p className="rounded-lg bg-success/10 px-3 py-2 text-xs font-medium text-success">
                  Selected park
                </p>
              )}
            </div>
          </>
        )

        return (
          <article
            key={park.id || park.slug || park.name}
            className={cn(
              'flex min-h-full flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm transition-colors',
              selected ? 'border-primary ring-2 ring-primary/15' : 'hover:border-primary/40',
            )}
          >
            {content}
            {reportLink ? (
              <Link
                href={`/citizen/report?park=${encodeURIComponent(park.slug)}`}
                className={cn(buttonVariants({ size: 'lg' }), 'mt-auto h-10 w-full')}
              >
                Select Park
              </Link>
            ) : (
              <Button
                type="button"
                size="lg"
                className="mt-auto h-10 w-full"
                onClick={() => onSelect?.(park)}
                aria-pressed={selected}
              >
                Select Park
              </Button>
            )}
          </article>
        )
      })}
    </div>
  )
}
