import Link from 'next/link'
import { ShieldAlert } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 p-6">
      <section className="flex w-full max-w-md flex-col items-center gap-5 rounded-2xl border bg-card p-8 text-center shadow-sm">
        <Logo />
        <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-bold">Unauthorized access</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            This account does not have administrator access. Return to the Citizen Portal or sign in with an administrator account.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:flex-row">
          <Link href="/citizen" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'flex-1')}>Citizen Portal</Link>
          <Link href="/admin-sign-in" className={cn(buttonVariants({ size: 'lg' }), 'flex-1')}>Admin Sign-in</Link>
        </div>
      </section>
    </main>
  )
}
