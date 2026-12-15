'use client'

import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Send, Trash2 } from 'lucide-react'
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
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const submitInFlight = useRef(false)
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    const prototype = findPrototypeParkBySlug(initialParkSlug)
    if (prototype) setSelectedParkName(prototype.name)
  }, [initialParkSlug])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function selectPark(park: PrototypePark) {
    setSelectedParkName(park.name)
    setMessage(null)
  }

  function handleImageChange(file: File | null) {
    setMessage(null)

    if (!file) {
      setSelectedImage(null)
      setPreviewUrl(null)
      return
    }

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setSelectedImage(null)
      setPreviewUrl(null)
      setMessage({ type: 'error', text: 'Please select a JPG, JPEG, PNG or WEBP image.' })
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setSelectedImage(null)
      setPreviewUrl(null)
      setMessage({ type: 'error', text: 'The selected image must be 10 MB or smaller.' })
      return
    }

    setSelectedImage(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitInFlight.current) return

    const formElement = formRef.current
    const form = formElement ? new FormData(formElement) : null
    const description = String(form?.get('description') ?? '').trim()

    if (!selectedParkName) {
      setMessage({ type: 'error', text: 'Please select a park before submitting the complaint.' })
      return
    }

    if (!description) {
      setMessage({ type: 'error', text: 'Please describe the issue you noticed.' })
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

      const { data: livePark, error: liveParkError } = await supabase
        .from('parks')
        .select('id, name')
        .eq('name', selectedParkName)
        .maybeSingle()

      if (liveParkError) {
        if (liveParkError.code === 'PGRST205') {
          throw new Error('The parks table is not available in Supabase yet. Please run the PARKORA database setup SQL.')
        }
        throw liveParkError
      }

      if (!livePark?.id) {
        throw new Error('This park record was not found in Supabase. Please run the PARKORA database setup SQL.')
      }

      let photoPaths: string[] = []

      if (selectedImage) {
        const extension = selectedImage.type === 'image/png'
          ? 'png'
          : selectedImage.type === 'image/webp'
            ? 'webp'
            : 'jpg'
        const photoPath = `${auth.user.id}/${crypto.randomUUID()}.${extension}`
        const { error: uploadError } = await supabase.storage
          .from('complaint-photos')
          .upload(photoPath, selectedImage, {
            cacheControl: '3600',
            upsert: false,
            contentType: selectedImage.type,
          })

        if (uploadError) throw uploadError
        photoPaths = [photoPath]
      }

      const { data: complaint, error } = await supabase
        .from('complaints')
        .insert({
          reporter_id: auth.user.id,
          park_id: livePark.id,
          title: `Issue at ${livePark.name}`,
          description,
          category: 'other',
          severity: 'medium',
          status: 'submitted',
          photo_paths: photoPaths,
        })
        .select('id, reference_code')
        .single()

      if (error) {
        if (photoPaths.length > 0) {
          await supabase.storage.from('complaint-photos').remove(photoPaths)
        }
        throw error
      }

      if (formRef.current) {
        formRef.current.reset()
      }
      setSelectedParkName(null)
      setSelectedImage(null)
      setMessage({
        type: 'success',
        text: 'Complaint submitted successfully!',
      })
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
        ? { ...prototype, id: park.id?.trim() || '' }
        : null
    })
    .filter((park): park is PrototypePark => park !== null)
    .filter((park, index, all) => all.findIndex((candidate) => candidate.slug === park.slug) === index)

  const cards = prototypeParks.length === 4
    ? prototypeParks
    : Array.from(new Map(
        parks
          .map((park) => {
            const prototype = findPrototypeParkByName(park.name)
            return prototype ? [prototype.slug, { ...prototype, id: park.id?.trim() || '' }] as const : null
          })
          .filter((entry): entry is readonly [string, PrototypePark] => entry !== null),
      ).values())

  return (
    <form ref={formRef} className="grid gap-6" onSubmit={handleSubmit}>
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

      <Panel title="Optional Photograph">
        <div className="flex flex-col gap-4">
          <input
            id="complaint-image"
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => handleImageChange(event.target.files?.[0] ?? null)}
          />

          {previewUrl ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative h-40 w-full overflow-hidden rounded-xl border sm:w-64">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl} alt="Selected complaint photograph preview" className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-wrap gap-2">
                <label htmlFor="complaint-image" className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg border border-input px-3 text-sm font-medium hover:bg-muted">
                  Replace image
                </label>
                <Button type="button" variant="outline" size="sm" onClick={() => handleImageChange(null)}>
                  <Trash2 className="size-4" aria-hidden="true" />
                  Remove
                </Button>
              </div>
            </div>
          ) : (
            <label
              htmlFor="complaint-image"
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-muted/40 px-4 py-8 text-center hover:bg-muted"
            >
              <ImagePlus className="size-7 text-muted-foreground" aria-hidden="true" />
              <span className="text-sm font-medium">Upload Image</span>
              <span className="text-xs text-muted-foreground">JPG, JPEG, PNG or WEBP, up to 10 MB</span>
            </label>
          )}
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

      <Panel title="Step 4: Issue Submission">
        <Button type="submit" size="lg" className="h-11 w-full sm:w-auto" disabled={loading || cards.length === 0}>
          <Send className="size-4" aria-hidden="true" />
          {loading ? 'Submitting…' : 'Submit Complaint'}
        </Button>
      </Panel>
    </form>
  )
}
