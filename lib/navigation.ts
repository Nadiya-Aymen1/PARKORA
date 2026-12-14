import {
  Activity,
  BarChart3,
  BrainCircuit,
  ClipboardList,
  Copy,
  FileCheck2,
  HeartPulse,
  LayoutDashboard,
  ListChecks,
  MapPinned,
  MessageSquareWarning,
  ScanSearch,
  ShieldCheck,
  Trees,
  UploadCloud,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

export type PortalKey = 'citizen' | 'admin' | 'ai'

export interface NavItem {
  title: string
  href: string
  icon: LucideIcon
}

export interface PortalConfig {
  key: PortalKey
  label: string
  description: string
  nav: NavItem[]
}

export const PORTALS: Record<PortalKey, PortalConfig> = {
  citizen: {
    key: 'citizen',
    label: 'Citizen Portal',
    description: 'Report and track park issues',
    nav: [
      { title: 'Overview', href: '/citizen', icon: LayoutDashboard },
      { title: 'Report an issue', href: '/citizen/report', icon: MessageSquareWarning },
      { title: 'Find parks', href: '/citizen/parks', icon: MapPinned },
      { title: 'Complaint tracking', href: '/citizen/complaints', icon: ListChecks },
    ],
  },
  admin: {
    key: 'admin',
    label: 'Administrator',
    description: 'Municipal operations centre',
    nav: [
      { title: 'Overview', href: '/admin', icon: LayoutDashboard },
      { title: 'Park management', href: '/admin/parks', icon: Trees },
      { title: 'Complaints', href: '/admin/complaints', icon: ClipboardList },
      { title: 'Pending approvals', href: '/admin/approvals', icon: FileCheck2 },
      { title: 'Worker management', href: '/admin/workers', icon: Users },
      { title: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
      { title: 'Predictive maintenance', href: '/admin/predictive', icon: Activity },
    ],
  },
  ai: {
    key: 'ai',
    label: 'AI Intelligence Centre',
    description: 'Gemini-powered park intelligence',
    nav: [
      { title: 'Overview', href: '/ai', icon: BrainCircuit },
      { title: 'Image analysis', href: '/ai/image-analysis', icon: ScanSearch },
      { title: 'Duplicate detection', href: '/ai/duplicates', icon: Copy },
      { title: 'Predictive maintenance', href: '/ai/predictive', icon: Activity },
      { title: 'Park health scores', href: '/ai/health', icon: HeartPulse },
      { title: 'Repair verification', href: '/ai/verification', icon: ShieldCheck },
    ],
  },
}

export const PORTAL_SWITCHER: { key: PortalKey; href: string; icon: LucideIcon }[] = [
  { key: 'citizen', href: '/citizen', icon: Users },
  { key: 'admin', href: '/admin', icon: ShieldCheck },
  { key: 'ai', href: '/ai', icon: BrainCircuit },
]
