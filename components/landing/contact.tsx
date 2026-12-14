'use client'

import { useState } from 'react'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { IntegrationNotice } from '@/components/shared/status-notices'
import { SectionHeading } from './section-heading'

export function Contact() {
  const [attempted, setAttempted] = useState(false)

  return (
    <section id="contact" className="scroll-mt-20 bg-secondary/50 py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 md:px-6 lg:grid-cols-2 lg:gap-20">
        <SectionHeading
          eyebrow="Contact"
          title="Bring PARKORA to your city"
          description="Tell us about your parks and community. We work with municipalities, councils and park operators of every size."
        />
        <form
          className="flex flex-col gap-5 rounded-2xl border bg-card p-6 shadow-sm md:p-8"
          onSubmit={(e) => {
            e.preventDefault()
            setAttempted(true)
          }}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="contact-name">Full name</Label>
              <Input id="contact-name" name="name" required autoComplete="name" className="h-10" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="contact-email">Email</Label>
              <Input id="contact-email" name="email" type="email" required autoComplete="email" className="h-10" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="contact-org">Organisation</Label>
            <Input id="contact-org" name="organisation" autoComplete="organization" className="h-10" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="contact-message">Message</Label>
            <Textarea id="contact-message" name="message" required rows={5} />
          </div>
          {attempted && (
            <IntegrationNotice integration="supabase">
              Your message was not sent. Contact submissions will be stored once the backend is connected in Phase 2.
            </IntegrationNotice>
          )}
          <Button type="submit" size="lg" className="h-11 self-start px-5">
            <Send className="size-4" aria-hidden="true" />
            Send message
          </Button>
        </form>
      </div>
    </section>
  )
}
