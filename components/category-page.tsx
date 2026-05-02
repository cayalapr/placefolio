import { PlacesGrid } from '@/components/places-grid'
import type { Place } from '@/lib/types'

interface CategoryPageProps {
  title: string
  description: string
  places: Place[]
  emptyMessage?: string
}

export function CategoryPage({ title, description, places, emptyMessage }: CategoryPageProps) {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <div className="mb-12">
        <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-muted-foreground text-lg leading-relaxed">
          {description}
        </p>
      </div>
      <PlacesGrid 
        places={places} 
        emptyMessage={emptyMessage || `No ${title.toLowerCase()} added yet.`}
      />
    </section>
  )
}
