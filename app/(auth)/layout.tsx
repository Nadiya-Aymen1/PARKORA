import Image from 'next/image'
import { Logo } from '@/components/brand/logo'
import { ThemeToggle } from '@/components/theme/theme-toggle'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-8 p-6 md:p-10">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <main className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
      <div className="relative hidden overflow-hidden bg-primary lg:block">
        <Image
          src="/images/park-path.png"
          alt=""
          fill
          sizes="50vw"
          className="object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/30 to-transparent" />
        <blockquote className="absolute right-10 bottom-10 left-10 flex flex-col gap-3 text-primary-foreground">
          <p className="text-2xl leading-snug font-semibold text-balance">
            Smarter Parks. Greener Cities. Better Communities.
          </p>
          <footer className="text-sm opacity-80">PARKORA smart park platform</footer>
        </blockquote>
      </div>
    </div>
  )
}
