import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseConfiguration } from '@/lib/supabase-config'

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const next = requestUrl.searchParams.get('next')
  const callbackError = requestUrl.searchParams.get('error')
  const errorCode = requestUrl.searchParams.get('error_code')
  const errorDescription = requestUrl.searchParams.get('error_description')?.toLowerCase() ?? ''

  const forwardedHost = request.headers.get('x-forwarded-host')
  const host = forwardedHost || request.headers.get('host')
  const protocol = request.headers.get('x-forwarded-proto') || (host?.includes('localhost') ? 'http' : 'https')
  const callbackOrigin = host && host !== '0.0.0.0' && host !== '::'
    ? `${protocol}://${host}`
    : 'http://localhost:3000'

  function verificationRedirect(reason: 'expired' | 'invalid' | 'used') {
    return NextResponse.redirect(
      new URL(`/login?error=verification&reason=${reason}`, callbackOrigin),
    )
  }

  if (callbackError) {
    if (errorCode === 'otp_expired' || errorDescription.includes('expired')) {
      return verificationRedirect('expired')
    }
    if (
      errorDescription.includes('already used') ||
      errorDescription.includes('already been used') ||
      errorDescription.includes('single-use')
    ) {
      return verificationRedirect('used')
    }
    return verificationRedirect('invalid')
  }

  if (!code) {
    return verificationRedirect('invalid')
  }

  const { url, key } = getSupabaseConfiguration()

  if (!url || !key) {
    return NextResponse.redirect(new URL('/login?error=configuration', request.url))
  }

  const cookieStore = await cookies()
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          cookieStore.set(name, value, options)
        })
      },
    },
  })

  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    const description = error.message.toLowerCase()

    if (error.code === 'otp_expired' || description.includes('expired')) {
      return verificationRedirect('expired')
    }
    if (
      description.includes('already used') ||
      description.includes('already been used') ||
      description.includes('single-use')
    ) {
      return verificationRedirect('used')
    }
    return verificationRedirect('invalid')
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  let destination = next && next.startsWith('/') ? next : '/citizen'

  return NextResponse.redirect(new URL(destination, callbackOrigin))
}
