import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { SectionHeading } from './section-heading'

const FAQS = [
	{
		q: 'Who can use PARKORA?',
		a: 'Anyone can create a citizen account to report and track park issues. Municipal administrators receive role-based access provisioned by their organisation.',
	},
	{
		q: 'How does the AI image analysis work?',
		a: 'When you attach a photo, it is sent to a secure server that uses Google Gemini to classify the issue and estimate severity. API keys and processing never run in your browser.',
	},
	{
		q: 'Can I track the progress of my report?',
		a: 'Yes. Every report moves through clear stages — submitted, under review, assigned, in progress and resolved — and you can follow each change from your dashboard.',
	},
	{
		q: 'What happens to my personal data?',
		a: 'Only the information needed to process your report is stored. Access is protected with row-level security so you only ever see your own reports and personal details.',
	},
	{
		q: 'Is PARKORA available in my city?',
		a: 'PARKORA is being prepared for municipal pilots. Get in touch through the contact form below if your city or organisation is interested.',
	},
]

export function Faq() {
	return (
		<section id="faq" className="scroll-mt-20 py-20 md:py-28">
			<div className="mx-auto grid max-w-7xl gap-12 px-4 md:px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
				<SectionHeading
					eyebrow="FAQ"
					title="Frequently asked questions"
					description="Everything you need to know about reporting, tracking and how PARKORA uses AI."
				/>
				<Accordion className="rounded-2xl border bg-card px-6">
					{FAQS.map((item) => (
						<AccordionItem key={item.q} value={item.q}>
							<AccordionTrigger className="py-5 text-base font-medium">{item.q}</AccordionTrigger>
							<AccordionContent className="leading-relaxed text-muted-foreground">{item.a}</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			</div>
		</section>
	)
}
