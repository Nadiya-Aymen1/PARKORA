export type UserRole = 'citizen' | 'admin' | 'worker'

export type ComplaintStatus = 'submitted' | 'under_review' | 'assigned' | 'in_progress' | 'resolved' | 'rejected'
export type Severity = 'low' | 'medium' | 'high' | 'critical'
export type ComplaintCategory =
  | 'lighting'
  | 'benches'
  | 'playground'
  | 'litter'
  | 'vegetation'
  | 'water'
  | 'pathways'
  | 'other'

export interface Park {
  id: string
  name: string
  district: string
  areaHectares: number
  healthScore: number
  openIssues: number
  amenities: string[]
}

export interface Complaint {
  id: string
  title: string
  description?: string
  parkId: string
  parkName: string
  category: ComplaintCategory
  severity: Severity
  status: ComplaintStatus
  createdAt: string
  reporter?: string
}

export type TaskStatus = 'assigned' | 'pending' | 'in_progress' | 'completed'

export interface MaintenanceTask {
  id: string
  complaintId: string
  title: string
  parkName: string
  severity: Severity
  status: TaskStatus
  dueDate: string
}

export interface Worker {
  id: string
  name: string
  specialty: string
  activeTasks: number
  completedThisMonth: number
  status: 'available' | 'on_job' | 'off_duty'
}

export interface Activity {
  id: string
  message: string
  timestamp: string
  kind: 'submitted' | 'assigned' | 'progress' | 'resolved'
}

export interface MaintenancePrediction {
  id: string
  asset: string
  parkName: string
  riskScore: number
  predictedWindow: string
  reason: string
}
