import type { Place } from '@/lib/types'

export interface PlaceFilters {
  q?: string
  location?: string
  tag?: string
  sort?: 'newest' | 'oldest' | 'az'
}

export function filterPlaces(places: Place[], f: PlaceFilters): Place[] {
  const q = f.q?.trim().toLowerCase()
  let out = places.filter((p) => {
    if (q && !`${p.title} ${p.subtitle ?? ''} ${p.location_label ?? ''}`.toLowerCase().includes(q)) return false
    if (f.location && p.location_label !== f.location) return false
    if (f.tag && !(p.tags ?? []).includes(f.tag)) return false
    return true
  })
  if (f.sort === 'oldest') out = [...out].reverse()
  if (f.sort === 'az') out = [...out].sort((a, b) => a.title.localeCompare(b.title))
  return out
}

export function uniqueLocations(places: Place[]): string[] {
  return [...new Set(places.map((p) => p.location_label).filter(Boolean) as string[])].sort()
}

export function uniqueTags(places: Place[]): string[] {
  return [...new Set(places.flatMap((p) => p.tags ?? []))].sort()
}
