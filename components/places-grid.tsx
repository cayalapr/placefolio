import type { Place } from '@/lib/types'
import { PlaceCard } from './place-card'

interface PlacesGridProps {
  places: Place[]
  emptyMessage?: string
}

export function PlacesGrid({ places, emptyMessage = 'No places found.' }: PlacesGridProps) {
  if (places.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center bg-secondary/50 border border-border">
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {places.map((place) => (
        <PlaceCard key={place.id} place={place} />
      ))}
    </div>
  )
}
