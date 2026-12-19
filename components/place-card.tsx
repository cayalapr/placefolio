import type { Place } from '@/lib/types'
import { categoryLabels } from '@/lib/types'
import { ContentCard } from '@/components/content-card'

export function PlaceCard({ place, className }: { place: Place; className?: string }) {
  const pills = [place.location_label, place.tags?.[0] ?? place.price_label].filter(Boolean) as string[]

  return (
    <ContentCard
      className={className}
      href={`/${place.category}/${place.slug}`}
      imageUrl={place.header_image_url}
      title={place.title}
      description={place.subtitle}
      topLeft={<span className="pill">{categoryLabels[place.category]}</span>}
      bottomLeft={pills.slice(0, 2).map((p) => (
        <span key={p} className="pill-dark">{p}</span>
      ))}
    />
  )
}
