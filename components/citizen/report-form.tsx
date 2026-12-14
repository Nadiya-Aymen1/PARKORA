'use client'

import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Panel } from '@/components/dashboard/primitives'
import { ParkCards } from '@/components/citizen/park-cards'
import { createSupabaseBrowserClient } from '@/lib/supabase'
import { findPrototypeParkByName, findPrototypeParkBySlug, type PrototypePark } from '@/lib/prototype-parks'
import { useRouter } from 'next/navigation'

export interface ReportPark {
  id: string
  name: string
  address?: string
  slug?: string
}

export function ReportForm({ parks, initialParkSlug }: { parks: ReportPark[]; initialParkSlug?: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [selectedParkName, setSelectedParkName] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const submitInFlight = useRef(false)

  useEffect(() => {
    const prototype = findPrototypeParkBySlug(initialParkSlug)
    if (prototype) setSelectedParkName(prototype.name)
  }, [initialParkSlug])

  function selectPark(park: PrototypePark) {
    setSelectedParkName(park.name)
    setMessage(null)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitInFlight.current) return

    const form = new FormData(event.currentTarget)
    const description = String(form.get('description') ?? '').trim()

    if (!selectedParkName) {
      setMessage({ type: 'error', text: 'Please select a park before submitting the complaint.' })
      return
    }

    if (!description) {
      setMessage({ type: 'error', text: 'Please describe the issue you noticed.' })
      return
    }

    const park = parks.find((item) => item.name === selectedParkName)
    if (!park?.id) {
      setMessage({ type: 'error', text: 'This park is not available in Supabase yet. Please run the PARKORA database setup SQL.' })
      return
    }

    submitInFlight.current = true
    setLoading(true)
    setMessage(null)

    try {
      const supabase = createSupabaseBrowserClient()
      const { data: auth, error: authError } = await supabase.auth.getUser()

      if (authError || !auth.user) {
        throw new Error('Please sign in again before submitting a complaint.')
      }

      const { data: complaint, error } = await supabase
        .from('complaints')
        .insert({
          reporter_id: auth.user.id,
          park_id: park.id,
          title: `Issue at ${park.name}`,
          description,
          category: 'other',
          severity: 'medium',
          status: 'submitted',
          photo_paths: [],
        })
        .select('id, reference_code')
        .single()

      if (error) throw error

      event.currentTarget.reset()
      setMessage({
        type: 'success',
        text: `Complaint ${complaint.reference_code} was submitted successfully.`,
      })
      setSelectedParkName(selectedParkName)
      router.refresh()
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'The complaint could not be submitted. Please try again.',
      })
    } finally {
      submitInFlight.current = false
      setLoading(false)
    }
  }

  const prototypeParks = parks
    .map((park) => {
      const prototype = findPrototypeParkByName(park.name)
      return prototype
        ? { ...prototype, id: park.id }
        : null
    })
    .filter((park): park is PrototypePark => park !== null)

  const cards = prototypeParks.length === 4
    ? prototypeParks
    : parks
        .map((park) => {
          const prototype = findPrototypeParkByName(park.name)
          return prototype ? { ...prototype, id: park.id } : null
        })
        .filter((park): park is PrototypePark => park !== null)

  return (
    <form className="grid gap-6" onSubmit={handleSubmit}>
      <Panel title="Step 1: Select Park" description="Choose the park where you noticed the issue.">
        {cards.length > 0 ? (
          <ParkCards parks={cards} selectedParkName={selectedParkName} onSelect={selectPark} />
        ) : (
          <p className="text-sm text-muted-foreground">Park setup is not complete. Please run the Supabase parks setup SQL.</p>
        )}
        {selectedParkName && (
          <p className="rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-success">
            You are reporting an issue at: {selectedParkName}
          </p>
        )}
      </Panel>

      <Panel title="Step 2: Issue Description">
        <div className="flex flex-col gap-2">
          <Label htmlFor="description">Describe the issue</Label>
          <Textarea
            id="description"
            name="description"
            required
            rows={6}
            maxLength={2000}
            placeholder="Describe the problem you noticed in the park. For example, a broken bench near the entrance, overflowing dustbin, damaged playground equipment, or poor maintenance."
          />
        </div>
      </Panel>

      {message && (
        <div
          role="status"
          className={message.type === 'success'
            ? 'rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success'
            : 'rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive'}
        >
          {message.text}
        </div>
      )}

      <Panel title="Step 3: Issue Submission">
        <Button type="submit" size="lg" className="h-11 w-full sm:w-auto" disabled={loading || cards.length === 0}>
          <Send className="size-4" aria-hidden="true" />
          {loading ? 'Submitting…' : 'Submit Complaint'}
        </Button>
      </Panel>
    </form>
  )
}
