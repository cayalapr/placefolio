import Image from 'next/image'
import Link from 'next/link'
import type { Place } from '@/lib/types'
import { categoryLabels } from '@/lib/types'

interface PlaceCardProps {
  place: Place
}

export function PlaceCard({ place }: PlaceCardProps) {
  const href = `/${place.category}/${place.slug}`

  return (
    <Link href={href} className="group block">
      <article className="overflow-hidden border border-border bg-card transition-all duration-300 hover:shadow-md">
        <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
          {place.header_image_url ? (
            <Image
              src={place.header_image_url || "/placeholder.svg"}
              alt={place.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <span className="text-muted-foreground text-sm">No image</span>
            </div>
          )}
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center bg-card/90 px-2.5 py-1 text-xs font-medium text-foreground backdrop-blur-sm">
              {categoryLabels[place.category]}
            </span>
          </div>
        </div>
        <div className="p-4 flex flex-col h-24">
          <h3 className="font-serif font-semibold text-foreground text-balance leading-snug line-clamp-2">
            {place.title}
          </h3>
          {place.subtitle && (
            <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {place.subtitle}
            </p>
          )}
        </div>
      </article>
    </Link>
  )
}
