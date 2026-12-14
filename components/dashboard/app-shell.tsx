'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { PORTALS, PORTAL_SWITCHER, type PortalKey } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import { LogoutButton } from '@/components/auth/logout-button'

function isActive(pathname: string, href: string, root: string) {
  return href === root ? pathname === href : pathname.startsWith(href)
}

function SidebarNav({ portal, onNavigate }: { portal: PortalKey; onNavigate?: () => void }) {
  const pathname = usePathname()
  const config = PORTALS[portal]
  const root = config.nav[0].href

  return (
    <div className="flex h-full flex-col gap-6">
      <div className="px-5 pt-5">
        <Logo />
      </div>

      <div className="px-3">
        <p className="px-2 pb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          {config.label}
        </p>
        <nav aria-label={config.label} className="flex flex-col gap-0.5">
          {config.nav.map((item) => {
            const active = isActive(pathname, item.href, root)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <item.icon className="size-4 shrink-0" aria-hidden="true" />
                {item.title}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="mt-auto flex flex-col gap-2 border-t p-3">
        <p className="px-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Switch portal</p>
        <div className="grid grid-cols-4 gap-1">
          {PORTAL_SWITCHER.map((p) => (
            <Link
              key={p.key}
              href={p.href}
              onClick={onNavigate}
              title={PORTALS[p.key].label}
              className={cn(
                'flex h-9 items-center justify-center rounded-lg transition-colors',
                p.key === portal ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-muted',
              )}
            >
              <p.icon className="size-4" aria-hidden="true" />
              <span className="sr-only">{PORTALS[p.key].label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export function AppShell({ portal, children }: { portal: PortalKey; children: React.ReactNode }) {
  const config = PORTALS[portal]

  return (
    <div className="flex min-h-svh bg-muted/40">
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 border-r bg-card lg:block">
        <SidebarNav portal={portal} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-background/85 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <Sheet>
              <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation" />}>
                <Menu className="size-5" aria-hidden="true" />
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <SheetTitle className="sr-only">{config.label} navigation</SheetTitle>
                <SidebarNav portal={portal} />
              </SheetContent>
            </Sheet>
            <div className="flex flex-col">
              <p className="text-sm font-semibold">{config.label}</p>
              <p className="hidden text-xs text-muted-foreground sm:block">{config.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LogoutButton />
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 md:p-8">{children}</main>
      </div>
    </div>
  )
}
