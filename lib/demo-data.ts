/**
 * DEMO DATA — for visual previews only.
 * Every screen that renders these values shows a "Demo data" badge.
 * Replace these exports with Supabase queries in Phase 2.
 */
import type {
  Activity,
  Complaint,
  MaintenancePrediction,
  MaintenanceTask,
  Park,
  Worker,
} from '@/lib/types'

export const DEMO_PARKS: Park[] = [
  { id: 'p-01', name: 'Riverside Central Park', district: 'North', areaHectares: 24.5, healthScore: 91, openIssues: 3, amenities: ['Playground', 'Jogging track', 'Pond'] },
  { id: 'p-02', name: 'Greenway Gardens', district: 'East', areaHectares: 12.1, healthScore: 78, openIssues: 7, amenities: ['Botanical garden', 'Benches'] },
  { id: 'p-03', name: 'Lakeshore Commons', district: 'West', areaHectares: 31.8, healthScore: 64, openIssues: 12, amenities: ['Lake', 'Picnic area', 'Toilets'] },
  { id: 'p-04', name: 'Maple Hill Park', district: 'South', areaHectares: 8.4, healthScore: 86, openIssues: 2, amenities: ['Dog park', 'Playground'] },
  { id: 'p-05', name: 'Old Town Square Green', district: 'Central', areaHectares: 3.2, healthScore: 52, openIssues: 9, amenities: ['Fountain', 'Benches'] },
  { id: 'p-06', name: 'Willow Creek Reserve', district: 'North', areaHectares: 45.0, healthScore: 88, openIssues: 4, amenities: ['Nature trail', 'Bird hide'] },
]

export const DEMO_COMPLAINTS: Complaint[] = [
  { id: 'CMP-1042', title: 'Broken lamp post near east gate', parkId: 'p-03', parkName: 'Lakeshore Commons', category: 'lighting', severity: 'high', status: 'in_progress', createdAt: '2026-12-12', reporter: 'A. Rahman' },
  { id: 'CMP-1041', title: 'Swing chain snapped in playground', parkId: 'p-01', parkName: 'Riverside Central Park', category: 'playground', severity: 'critical', status: 'assigned', createdAt: '2026-12-12', reporter: 'J. Okafor' },
  { id: 'CMP-1039', title: 'Overflowing litter bins by the pond', parkId: 'p-01', parkName: 'Riverside Central Park', category: 'litter', severity: 'medium', status: 'resolved', createdAt: '2026-12-10', reporter: 'M. Silva' },
  { id: 'CMP-1037', title: 'Fallen branch blocking main path', parkId: 'p-05', parkName: 'Old Town Square Green', category: 'vegetation', severity: 'high', status: 'under_review', createdAt: '2026-12-09', reporter: 'L. Chen' },
  { id: 'CMP-1035', title: 'Fountain pump leaking water', parkId: 'p-05', parkName: 'Old Town Square Green', category: 'water', severity: 'medium', status: 'submitted', createdAt: '2026-12-08', reporter: 'R. Patel' },
  { id: 'CMP-1032', title: 'Cracked paving on jogging track', parkId: 'p-02', parkName: 'Greenway Gardens', category: 'pathways', severity: 'low', status: 'resolved', createdAt: '2026-12-05', reporter: 'S. Novak' },
  { id: 'CMP-1030', title: 'Damaged bench slats near rose garden', parkId: 'p-02', parkName: 'Greenway Gardens', category: 'benches', severity: 'low', status: 'resolved', createdAt: '2026-12-03', reporter: 'A. Rahman' },
]

export const DEMO_TASKS: MaintenanceTask[] = [
  { id: 'TSK-311', complaintId: 'CMP-1041', title: 'Replace swing chain and inspect frame', parkName: 'Riverside Central Park', severity: 'critical', status: 'assigned', dueDate: '2026-12-15' },
  { id: 'TSK-309', complaintId: 'CMP-1042', title: 'Repair lamp post wiring', parkName: 'Lakeshore Commons', severity: 'high', status: 'in_progress', dueDate: '2026-12-16' },
  { id: 'TSK-306', complaintId: 'CMP-1037', title: 'Clear fallen branch, assess tree', parkName: 'Old Town Square Green', severity: 'high', status: 'pending', dueDate: '2026-12-17' },
  { id: 'TSK-304', complaintId: 'CMP-1035', title: 'Service fountain pump seals', parkName: 'Old Town Square Green', severity: 'medium', status: 'pending', dueDate: '2026-12-19' },
  { id: 'TSK-298', complaintId: 'CMP-1039', title: 'Empty and relocate litter bins', parkName: 'Riverside Central Park', severity: 'medium', status: 'completed', dueDate: '2026-12-11' },
  { id: 'TSK-295', complaintId: 'CMP-1032', title: 'Patch cracked track paving', parkName: 'Greenway Gardens', severity: 'low', status: 'completed', dueDate: '2026-12-08' },
]

export const DEMO_WORKERS: Worker[] = [
  { id: 'w-01', name: 'Daniel Mensah', specialty: 'Electrical', activeTasks: 2, completedThisMonth: 14, status: 'on_job' },
  { id: 'w-02', name: 'Priya Nair', specialty: 'Horticulture', activeTasks: 1, completedThisMonth: 19, status: 'available' },
  { id: 'w-03', name: 'Tomás García', specialty: 'Carpentry', activeTasks: 3, completedThisMonth: 11, status: 'on_job' },
  { id: 'w-04', name: 'Hana Kobayashi', specialty: 'Plumbing', activeTasks: 0, completedThisMonth: 9, status: 'off_duty' },
  { id: 'w-05', name: 'Samuel Adeyemi', specialty: 'General upkeep', activeTasks: 1, completedThisMonth: 22, status: 'available' },
]

export const DEMO_ACTIVITY: Activity[] = [
  { id: 'a1', message: 'Your report CMP-1042 is now in progress', timestamp: '2 hours ago', kind: 'progress' },
  { id: 'a2', message: 'CMP-1041 was assigned to a maintenance crew', timestamp: '5 hours ago', kind: 'assigned' },
  { id: 'a3', message: 'CMP-1039 was marked as resolved', timestamp: 'Yesterday', kind: 'resolved' },
  { id: 'a4', message: 'You submitted a new report at Greenway Gardens', timestamp: '3 days ago', kind: 'submitted' },
]

export const DEMO_PREDICTIONS: MaintenancePrediction[] = [
  { id: 'pr1', asset: 'Playground equipment', parkName: 'Riverside Central Park', riskScore: 87, predictedWindow: 'Within 7 days', reason: 'Repeated wear reports and high weekend usage' },
  { id: 'pr2', asset: 'Fountain pump', parkName: 'Old Town Square Green', riskScore: 74, predictedWindow: '1–2 weeks', reason: 'Leak report and pump age beyond 6 years' },
  { id: 'pr3', asset: 'Lamp posts (east sector)', parkName: 'Lakeshore Commons', riskScore: 68, predictedWindow: '2–3 weeks', reason: 'Cluster of lighting faults on shared circuit' },
  { id: 'pr4', asset: 'Irrigation line B', parkName: 'Greenway Gardens', riskScore: 41, predictedWindow: '1–2 months', reason: 'Seasonal pressure variance' },
]

export const DEMO_COMPLAINT_TREND = [
  { month: 'Jul', submitted: 42, resolved: 35 },
  { month: 'Aug', submitted: 51, resolved: 44 },
  { month: 'Sep', submitted: 47, resolved: 46 },
  { month: 'Oct', submitted: 58, resolved: 49 },
  { month: 'Nov', submitted: 63, resolved: 57 },
  { month: 'Dec', submitted: 39, resolved: 31 },
]

export const DEMO_CATEGORY_BREAKDOWN = [
  { category: 'Lighting', count: 38 },
  { category: 'Litter', count: 52 },
  { category: 'Playground', count: 24 },
  { category: 'Vegetation', count: 31 },
  { category: 'Pathways', count: 19 },
  { category: 'Water', count: 14 },
]
