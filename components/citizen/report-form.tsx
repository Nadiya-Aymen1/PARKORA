'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ImagePlus, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Panel } from '@/components/dashboard/primitives'
import { createSupabaseBrowserClient } from '@/lib/supabase'

const CATEGORIES = ['Lighting', 'Benches', 'Playground', 'Litter', 'Vegetation', 'Water', 'Pathways', 'Other']

const selectClass =
  'h-10 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50'

export interface ReportPark {
  id: string
  name: string
}

export function ReportForm({ parks }: { parks: ReportPark[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setMessage(null)

    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const file = form.get('photo')
    const photo = file instanceof File && file.size > 0 ? file : null

    try {
      if (photo && photo.size > 10 * 1024 * 1024) {
        throw new Error('The photo must be 10 MB or smaller.')
      }

      if (photo && !['image/jpeg', 'image/png'].includes(photo.type)) {
        throw new Error('Please choose a JPG or PNG photo.')
      }

      const supabase = createSupabaseBrowserClient()
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        throw new Error('Please sign in again before submitting a report.')
      }

      const title = String(form.get('title') ?? '').trim()
      const parkId = String(form.get('park') ?? '')
      const category = String(form.get('category') ?? '')
      const description = String(form.get('description') ?? '').trim()

      const { data: complaint, error: complaintError } = await supabase
        .from('complaints')
        .insert({
          reporter_id: user.id,
          park_id: parkId,
          title,
          description,
          category,
          severity: 'medium',
          status: 'submitted',
        })
        .select('id, reference_code')
        .single()

      if (complaintError) throw complaintError

      let photoPaths: string[] = []

      if (photo) {
        const extension = photo.type === 'image/png' ? 'png' : 'jpg'
        const photoPath = `${user.id}/${complaint.id}/${crypto.randomUUID()}.${extension}`
        const { error: uploadError } = await supabase.storage
          .from('complaint-photos')
          .upload(photoPath, photo, {
            cacheControl: '3600',
            upsert: false,
            contentType: photo.type,
          })

        if (uploadError) {
          await supabase.from('complaints').delete().eq('id', complaint.id)
          throw uploadError
        }

        photoPaths = [photoPath]

        const { error: photoUpdateError } = await supabase
          .from('complaints')
          .update({ photo_paths: photoPaths })
          .eq('id', complaint.id)

        if (photoUpdateError) throw photoUpdateError
      }

      formElement.reset()
      setFileName(null)
      setMessage({
        type: 'success',
        text: `Report ${complaint.reference_code} was submitted successfully.`,
      })
      router.refresh()
    } catch (error) {
      const text = error instanceof Error ? error.message : 'The report could not be submitted.'
      setMessage({ type: 'error', text })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="grid gap-6 xl:grid-cols-[1.5fr_1fr]" onSubmit={handleSubmit}>
      <Panel title="Issue details">
        <div className="flex flex-col gap-2">
          <Label htmlFor="title">Short title</Label>
          <Input id="title" name="title" required maxLength={120} placeholder="e.g. Broken swing in playground" className="h-10" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="park">Park</Label>
            <select id="park" name="park" required className={selectClass} defaultValue="">
              <option value="" disabled>
                Select a park
              </option>
              {parks.map((park) => (
                <option key={park.id} value={park.id}>
                  {park.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="category">Category</Label>
            <select id="category" name="category" required className={selectClass} defaultValue="">
              <option value="" disabled>
                Select a category
              </option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category.toLowerCase()}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" name="description" required rows={5} maxLength={2000} placeholder="Describe the issue and its exact location." />
        </div>
      </Panel>

      <div className="flex flex-col gap-6">
        <Panel title="Photo" description="A photo helps document the issue.">
          <label
            htmlFor="photo"
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-muted/40 px-4 py-10 text-center transition-colors hover:bg-muted focus-within:ring-3 focus-within:ring-ring/50"
          >
            <ImagePlus className="size-7 text-muted-foreground" aria-hidden="true" />
            <span className="text-sm font-medium">{fileName ?? 'Choose an image'}</span>
            <span className="text-xs text-muted-foreground">JPG or PNG, up to 10 MB</span>
            <input
              id="photo"
              name="photo"
              type="file"
              accept="image/jpeg,image/png"
              className="sr-only"
              onChange={(event) => setFileName(event.target.files?.[0]?.name ?? null)}
            />
          </label>
        </Panel>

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

        <Button type="submit" size="lg" className="h-11" disabled={loading || parks.length === 0}>
          <Send className="size-4" aria-hidden="true" />
          {loading ? 'Submitting…' : 'Submit report'}
        </Button>
      </div>
    </form>
  )
}
