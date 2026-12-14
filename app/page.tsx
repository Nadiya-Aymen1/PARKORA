import { SiteHeader } from '@/components/landing/site-header'
import { Hero } from '@/components/landing/hero'
import { About } from '@/components/landing/about'
import { HowItWorks } from '@/components/landing/how-it-works'
import { Features } from '@/components/landing/features'
import { Benefits } from '@/components/landing/benefits'
import { Sustainability } from '@/components/landing/sustainability'
import { Faq } from '@/components/landing/faq'
import { Contact } from '@/components/landing/contact'
import { SiteFooter } from '@/components/landing/site-footer'

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <About />
        <HowItWorks />
        <Features />
        <Benefits />
        <Sustainability />
        <Faq />
        <Contact />
      </main>
      <SiteFooter />
    </>
  )
}
