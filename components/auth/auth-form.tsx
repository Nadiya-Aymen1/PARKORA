'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createSupabaseBrowserClient } from '@/lib/supabase'

type Mode = 'login' | 'register'

const COPY: Record<Mode, { title: string; subtitle: string; cta: string; alt: string; altHref: string; altCta: string }> = {
  login: {
    title: 'Welcome back',
    subtitle: 'Sign in to report issues and follow their progress.',
    cta: 'Sign in',
    alt: "Don't have an account?",
    altHref: '/register',
    altCta: 'Create one',
  },
  register: {
    title: 'Create your account',
    subtitle: 'Join your community in keeping parks safe and green.',
    cta: 'Create account',
    alt: 'Already have an account?',
    altHref: '/login',
    altCta: 'Sign in',
  },
}

function homeForRole(role: string | null) {
  if (role === 'admin') return '/admin'
  return '/citizen'
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [emailAddress, setEmailAddress] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const copy = COPY[mode]
  const submitInFlight = useRef(false)
  const resendInFlight = useRef(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const error = params.get('error')
    const reason = params.get('reason')

    if (error === 'configuration') {
      setMessage({ type: 'error', text: 'Supabase is not configured yet. Check the project environment values.' })
    } else if (reason === 'expired') {
      setMessage({ type: 'error', text: 'This verification link has expired. Request a fresh verification email below.' })
    } else if (reason === 'used') {
      setMessage({ type: 'error', text: 'This verification link has already been used. Sign in, or request a fresh link.' })
    } else if (reason === 'invalid') {
      setMessage({ type: 'error', text: 'This verification link is invalid. Request a fresh verification email below.' })
    } else if (error === 'verification') {
      setMessage({ type: 'error', text: 'Email verification could not be completed. Request a fresh verification link.' })
    }

    const savedUntil = Number(window.localStorage.getItem('parkora_verification_cooldown') ?? '0')
    if (savedUntil > Date.now()) {
      setResendCooldown(Math.ceil((savedUntil - Date.now()) / 1000))
    }
  }, [])

  useEffect(() => {
    if (resendCooldown <= 0) return

    const timer = window.setInterval(() => {
      setResendCooldown((current) => {
        if (current <= 1) {
          window.clearInterval(timer)
          window.localStorage.removeItem('parkora_verification_cooldown')
          return 0
        }
        return current - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [resendCooldown > 0])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitInFlight.current) return

    submitInFlight.current = true
    setLoading(true)
    setMessage(null)

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    const name = String(form.get('name') ?? '').trim()

    try {
      const supabase = createSupabaseBrowserClient()

      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: { full_name: name },
          },
        })

        if (error) throw error

        if (!data.session) {
          const until = Date.now() + 60_000
          window.localStorage.setItem('parkora_verification_cooldown', String(until))
          setResendCooldown(60)
          setMessage({
            type: 'success',
            text: 'Verification request accepted. Check your inbox and use the newest link.',
          })
          setEmailAddress(email)
          return
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user?.id)
          .maybeSingle()

        router.refresh()
        router.push(homeForRole(profile?.role ?? 'citizen'))
        return
      }

      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle()

      router.refresh()
      router.push(homeForRole(profile?.role ?? 'citizen'))
    } catch (error) {
      const supabaseMessage = error instanceof Error ? error.message : 'An unexpected authentication error occurred.'

      if (
        supabaseMessage.toLowerCase().includes('rate limit') ||
        supabaseMessage.toLowerCase().includes('too many') ||
        supabaseMessage.toLowerCase().includes('security purposes')
      ) {
        setMessage({ type: 'error', text: 'Too many signup requests. Please wait a few minutes and try again.' })
      } else if (supabaseMessage.toLowerCase().includes('smtp') || supabaseMessage.toLowerCase().includes('confirmation email')) {
        setMessage({ type: 'error', text: 'Your account could not be created because Supabase could not send the verification email. Please try again later.' })
      } else if (supabaseMessage.toLowerCase().includes('invalid login credentials')) {
        setMessage({ type: 'error', text: 'Email or password is incorrect.' })
      } else if (supabaseMessage.toLowerCase().includes('email not confirmed')) {
        setEmailAddress(email)
        setMessage({
          type: 'error',
          text: 'Email verification is required before signing in. Open the verification email or request a fresh link below.',
        })
      } else if (supabaseMessage.toLowerCase().includes('missing supabase')) {
        setMessage({ type: 'error', text: 'Supabase is not configured yet. Contact the project administrator.' })
      } else {
        setMessage({ type: 'error', text: supabaseMessage })
      }
    } finally {
      submitInFlight.current = false
      setLoading(false)
    }
  }

  async function handleResendVerification() {
    if (resendInFlight.current) return

    const email = emailAddress.trim()

    if (!email) {
      setMessage({ type: 'error', text: 'Enter your registered email address before requesting a new verification link.' })
      return
    }

    if (resendCooldown > 0) {
      setMessage({ type: 'error', text: `Please wait ${resendCooldown} seconds before requesting another email.` })
      return
    }

    resendInFlight.current = true
    setResending(true)
    setMessage(null)

    try {
      const supabase = createSupabaseBrowserClient()
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) throw error

      const until = Date.now() + 60_000
      window.localStorage.setItem('parkora_verification_cooldown', String(until))
      setResendCooldown(60)
      setMessage({
        type: 'success',
        text: 'A new verification email was sent. Check your inbox and use the newest link.',
      })
    } catch (error) {
      const supabaseMessage = error instanceof Error ? error.message : 'The verification email could not be sent.'
      const lowerMessage = supabaseMessage.toLowerCase()

      if (lowerMessage.includes('rate limit') || lowerMessage.includes('too many')) {
        setMessage({ type: 'error', text: 'Too many verification requests. Please wait a few minutes before trying again.' })
      } else if (lowerMessage.includes('smtp') || lowerMessage.includes('email')) {
        setMessage({ type: 'error', text: 'Supabase could not deliver the verification email. Check the email address or Supabase email/SMTP settings.' })
      } else {
        setMessage({ type: 'error', text: supabaseMessage })
      }
    } finally {
      resendInFlight.current = false
      setResending(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight">{copy.title}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{copy.subtitle}</p>
      </div>

      <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
        {mode === 'register' && (
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" name="name" required autoComplete="name" className="h-10" />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="h-10"
            value={emailAddress}
            onChange={(event) => setEmailAddress(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            className="h-10"
          />
          {mode === 'register' && <p className="text-xs text-muted-foreground">At least 8 characters.</p>}
        </div>

        {message && (
          <div
            role="status"
            className={
              message.type === 'success'
                ? 'rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success'
                : 'rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive'
            }
          >
            {message.text}
          </div>
        )}

        <Button type="submit" size="lg" className="h-10 w-full" disabled={loading}>
          {loading ? 'Please wait…' : copy.cta}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-10 w-full"
          disabled={resending || resendCooldown > 0}
          onClick={handleResendVerification}
        >
          {resending
            ? 'Resending…'
            : resendCooldown > 0
              ? `Resend verification email (${resendCooldown}s)`
              : 'Resend verification email'}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        {copy.alt}{' '}
        <Link href={copy.altHref} className="font-medium text-primary underline-offset-4 hover:underline">
          {copy.altCta}
        </Link>
      </p>

      {mode === 'register' && (
        <p className="text-center text-sm text-muted-foreground">
          New accounts are created as citizens. Administrator access is provisioned by your municipality.
        </p>
      )}
    </div>
  )
}
