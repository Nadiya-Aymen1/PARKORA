'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createSupabaseBrowserClient } from '@/lib/supabase'

export function LogoutButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleLogout() {
    setLoading(true)

    try {
      const supabase = createSupabaseBrowserClient()
      await supabase.auth.signOut()
      router.refresh()
      router.push('/login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-9 px-3"
      onClick={handleLogout}
      disabled={loading}
    >
      <LogOut className="size-4" aria-hidden="true" />
      <span className="hidden sm:inline">{loading ? 'Signing out…' : 'Sign out'}</span>
    </Button>
  )
}
