function cleanEnvironmentValue(value: string | undefined) {
  return value?.trim().replace(/^['"]|['"]$/g, '')
}

export function getSupabaseUrl() {
  const configuredUrl = cleanEnvironmentValue(process.env.NEXT_PUBLIC_SUPABASE_URL)
  if (!configuredUrl) return null

  try {
    const url = new URL(configuredUrl)

    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null

    // Supabase integrations require the project base URL.
    // Strip accidental API suffixes instead of appending paths again.
    const pathname = url.pathname.replace(/\/+$/, '')
    if (
      pathname.endsWith('/rest/v1') ||
      pathname.endsWith('/auth/v1') ||
      pathname.endsWith('/graphql/v1')
    ) {
      url.pathname = ''
    } else {
      url.pathname = ''
    }

    url.search = ''
    url.hash = ''

    return url.origin
  } catch {
    return null
  }
}

export function getSupabasePublishableKey() {
  return (
    cleanEnvironmentValue(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ??
    cleanEnvironmentValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ??
    null
  )
}

export function getSupabaseConfiguration() {
  return {
    url: getSupabaseUrl(),
    key: getSupabasePublishableKey(),
  }
}
