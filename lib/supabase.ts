import { createBrowserClient } from '@supabase/ssr'
import { getSupabaseConfiguration } from '@/lib/supabase-config'

export function createSupabaseBrowserClient() {
  const { url, key } = getSupabaseConfiguration()

  if (!url || !key) {
    throw new Error(
      'Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in the project-root .env.local file.',
    )
  }

  return createBrowserClient(url, key)
}
