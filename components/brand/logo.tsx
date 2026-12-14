import Link from 'next/link'
import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} aria-hidden="true">
      <path
        d="M16 2C9.9 2 5 6.8 5 12.8c0 7.7 9.3 15.6 10.1 16.3.5.4 1.3.4 1.8 0C17.7 28.4 27 20.5 27 12.8 27 6.8 22.1 2 16 2Z"
        className="fill-primary"
      />
      <path
        d="M21.6 7.6c-5.6-.3-9.9 2.6-10.2 7.2-.1 1.2.2 2.4.7 3.4l-1.7 1.9 1 .9 1.7-1.8c1 .6 2.1.9 3.3.8 4.4-.4 6.6-4.6 5.2-12.4Z"
        className="fill-success"
      />
      <path
        d="M12.8 18.6c1.8-3 4.2-5.2 7-6.6"
        fill="none"
        strokeWidth="1.2"
        strokeLinecap="round"
        className="stroke-primary"
      />
    </svg>
  )
}

export function Logo({
  className,
  href = '/',
  tone = 'default',
}: {
  className?: string
  href?: string
  tone?: 'default' | 'inverse'
}) {
  return (
    <Link href={href} className={cn('flex items-center gap-2', className)} aria-label="PARKORA home">
      <LogoMark />
      <span
        className={cn(
          'text-lg font-bold tracking-tight',
          tone === 'inverse' ? 'text-sidebar-foreground' : 'text-foreground',
        )}
      >
        PARKORA
      </span>
    </Link>
  )
}
