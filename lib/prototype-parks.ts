export interface PrototypePark {
  id: string
  slug: string
  name: string
  address: string
  district: string
  image: string
  areaHectares: number
  healthScore: number
  amenities: string[]
}

export const PROTOTYPE_PARKS: PrototypePark[] = [
  {
    id: 'cubbon-park',
    slug: 'cubbon-park',
    name: 'Cubbon Park',
    address: 'Kasturba Road, Bengaluru',
    district: 'Central Bengaluru',
    image: '/images/hero-park.png',
    areaHectares: 120,
    healthScore: 88,
    amenities: ['Walking paths', 'Jogging track', 'Children play area'],
  },
  {
    id: 'lalbagh-botanical-garden',
    slug: 'lalbagh-botanical-garden',
    name: 'Lalbagh Botanical Garden',
    address: 'Mavalli, Bengaluru',
    district: 'South Bengaluru',
    image: '/images/park-path.png',
    areaHectares: 240,
    healthScore: 92,
    amenities: ['Botanical garden', 'Lake', 'Walking paths'],
  },
  {
    id: 'jp-park',
    slug: 'jp-park',
    name: 'Jaya Prakash Narayana Park (JP Park)',
    address: 'Mathikere, Bengaluru',
    district: 'North Bengaluru',
    image: '/images/park-maintenance.png',
    areaHectares: 85,
    healthScore: 82,
    amenities: ['Lake', 'Garden', 'Walking track'],
  },
  {
    id: 'bugle-rock-park',
    slug: 'bugle-rock-park',
    name: 'Bugle Rock Park',
    address: 'Basavanagudi, Bengaluru',
    district: 'South Bengaluru',
    image: '/images/hero-park.png',
    areaHectares: 2.8,
    healthScore: 79,
    amenities: ['Rock formations', 'Benches', 'Walking area'],
  },
]

export function findPrototypeParkByName(name: string | null | undefined) {
  if (!name) return null
  return PROTOTYPE_PARKS.find((park) => park.name === name) ?? null
}

export function findPrototypeParkBySlug(slug: string | null | undefined) {
  if (!slug) return null
  return PROTOTYPE_PARKS.find((park) => park.slug === slug) ?? null
}
