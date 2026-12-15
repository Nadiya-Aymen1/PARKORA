'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createSupabaseBrowserClient } from '@/lib/supabase'

export default function AdminSignInPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const inFlight = useRef(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (inFlight.current) return

    inFlight.current = true
    setLoading(true)
    setMessage(null)

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')

    try {
      const supabase = createSupabaseBrowserClient()
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })

      if (error) {
        if (error.message.toLowerCase().includes('invalid login credentials')) {
          throw new Error('Invalid email or password.')
        }
        throw error
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle()

      if (profileError) throw profileError

      if (profile?.role !== 'admin') {
        setMessage({
          type: 'error',
          text: 'Unauthorized account. This account does not have administrator access.',
        })
        return
      }

      router.refresh()
      router.push('/admin')
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Admin sign-in could not be completed.',
      })
    } finally {
      inFlight.current = false
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <section className="flex min-h-svh flex-col p-6 md:p-10">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex flex-col gap-2">
              <h1 className="text-2xl font-bold tracking-tight">Administrator sign-in</h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Use your existing PARKORA account with administrator access.
              </p>
            </div>

            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-2">
                <Label htmlFor="admin-email">Email</Label>
                <Input id="admin-email" name="email" type="email" required autoComplete="email" placeholder="admin@example.com" className="h-10" />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="admin-password">Password</Label>
                <div className="relative">
                  <Input
                    id="admin-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    className="h-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted-foreground hover:bg-muted"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {message && (
                <p
                  role="status"
                  className={message.type === 'success'
                    ? 'rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success'
                    : 'rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive'}
                >
                  {message.text}
                </p>
              )}

              <Button type="submit" size="lg" className="h-10 w-full" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign In'}
              </Button>

              <Link href="/login" className="text-center text-sm font-medium text-primary underline-offset-4 hover:underline">
                Citizen or general sign-in
              </Link>
            </form>
          </div>
        </div>
      </section>

      <aside className="hidden bg-primary/10 lg:block" aria-label="PARKORA administration" />
    </main>
  )
}
