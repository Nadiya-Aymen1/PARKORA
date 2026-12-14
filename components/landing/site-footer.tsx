import Link from 'next/link'
import { Logo } from '@/components/brand/logo'

const COLUMNS = [
	{
		title: 'Platform',
		links: [
			{ label: 'Citizen portal', href: '/citizen' },
			{ label: 'Administrator', href: '/admin' },
			{ label: 'AI Intelligence Centre', href: '/ai' },
		],
	},
	{
		title: 'Product',
		links: [
			{ label: 'How it works', href: '/#how-it-works' },
			{ label: 'AI features', href: '/#features' },
			{ label: 'Sustainability', href: '/#sustainability' },
			{ label: 'FAQ', href: '/#faq' },
		],
	},
	{
		title: 'Account',
		links: [
			{ label: 'Sign in', href: '/login' },
			{ label: 'Create account', href: '/register' },
			{ label: 'Contact', href: '/#contact' },
		],
	},
]

export function SiteFooter() {
	return (
		<footer className="border-t bg-background">
			<div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.5fr_repeat(3,1fr)] md:px-6">
				<div className="flex flex-col gap-4">
					<Logo />
					<p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
						Smarter Parks. Greener Cities. Better Communities.
					</p>
				</div>
				{COLUMNS.map((col) => (
					<nav
						key={col.title}
						aria-label={col.title}
						className="flex flex-col gap-3"
					>
						<h2 className="text-sm font-semibold">{col.title}</h2>
						<ul className="flex flex-col gap-2">
							{col.links.map((link) => (
								<li key={link.href}>
									<Link
										href={link.href}
										className="text-sm text-muted-foreground transition-colors hover:text-foreground"
									>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
				))}
			</div>
			<div className="border-t">
				<p className="mx-auto max-w-7xl px-4 py-6 text-xs text-muted-foreground md:px-6">
					{`© ${new Date().getFullYear()} PARKORA. All rights reserved.`}
				</p>
			</div>
		</footer>
	)
}
