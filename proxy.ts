import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseConfiguration } from '@/lib/supabase-config'

const PROTECTED_ROOTS = ['/citizen', '/admin', '/ai']

function homeForRole(role: string | null) {
  if (role === 'admin') return '/admin'
  return '/citizen'
}

export async function proxy(request: NextRequest) {
  const { url, key } = getSupabaseConfiguration()

  if (!url || !key) {
    const pathname = request.nextUrl.pathname
    const needsProtection = PROTECTED_ROOTS.some((root) => pathname === root || pathname.startsWith(`${root}/`))

    if (needsProtection) {
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = '/login'
      loginUrl.search = '?error=configuration'
      return NextResponse.redirect(loginUrl)
    }

    return NextResponse.next()
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options)
        })
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname
  const isProtected = PROTECTED_ROOTS.some((root) => pathname === root || pathname.startsWith(`${root}/`))
    && pathname !== '/admin-sign-in'
    && pathname !== '/unauthorized'
  const isAuthPage = pathname === '/login' || pathname === '/register'
  const isAdminSignIn = pathname === '/admin-sign-in'

  if (!user && pathname.startsWith('/admin') && !isAdminSignIn) {
    const signInUrl = request.nextUrl.clone()
    signInUrl.pathname = '/admin-sign-in'
    signInUrl.search = ''
    return NextResponse.redirect(signInUrl)
  }

  let role: 'citizen' | 'admin' = 'citizen'

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()

    if (profile?.role === 'admin') {
      role = 'admin'
    }

    if (isAuthPage) {
      const destination = request.nextUrl.clone()
      destination.pathname = homeForRole(role)
      destination.search = ''
      return NextResponse.redirect(destination)
    }
  }

  if (pathname.startsWith('/worker')) {
    const destination = request.nextUrl.clone()
    destination.pathname = user && role === 'admin' ? '/admin' : user ? '/citizen' : '/login'
    destination.search = ''
    return NextResponse.redirect(destination)
  }

  if (pathname.startsWith('/admin') && pathname !== '/admin-sign-in' && user && role !== 'admin') {
    const unauthorizedUrl = request.nextUrl.clone()
    unauthorizedUrl.pathname = '/unauthorized'
    unauthorizedUrl.search = ''
    return NextResponse.redirect(unauthorizedUrl)
  }

  if (isProtected) {
    const allowed =
      (pathname.startsWith('/citizen') && role === 'citizen') ||
      (pathname.startsWith('/admin') && role === 'admin')

    if (!allowed) {
      const destination = request.nextUrl.clone()
      destination.pathname = homeForRole(role)
      destination.search = ''
      return NextResponse.redirect(destination)
    }
  }

  if (!user && isProtected) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    loginUrl.search = ''
    return NextResponse.redirect(loginUrl)
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
