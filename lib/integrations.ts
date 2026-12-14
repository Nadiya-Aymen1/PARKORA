export type IntegrationKey = 'supabase' | 'gemini' | 'maps'

export interface IntegrationStatus {
  key: IntegrationKey
  name: string
  purpose: string
  configured: boolean
  phase: string
}

/**
 * Single source of truth for integration readiness. Flip `configured` to true only
 * after the integration has been connected server-side and verified end-to-end.
 */
export const INTEGRATIONS: Record<IntegrationKey, IntegrationStatus> = {
  supabase: {
    key: 'supabase',
    name: 'Supabase',
    purpose: 'Database, authentication and file storage',
    configured: false,
    phase: 'Phase 2',
  },
  gemini: {
    key: 'gemini',
    name: 'Google Gemini',
    purpose: 'Server-side image analysis, duplicate detection and repair verification',
    configured: false,
    phase: 'Phase 3',
  },
  maps: {
    key: 'maps',
    name: 'Google Maps',
    purpose: 'Park locations, issue geotagging and route planning',
    configured: false,
    phase: 'Phase 3',
  },
}
