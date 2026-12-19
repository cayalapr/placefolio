import { Suspense } from 'react'
import { FilterBar } from '@/components/filter-bar'
import { PlaceCard } from '@/components/place-card'
import { SectionHeader } from '@/components/section-header'
import { filterPlaces, uniqueLocations, uniqueTags, type PlaceFilters } from '@/lib/places-filter'
import type { Place } from '@/lib/types'

interface CategoryPageProps {
  title: string
  description: string
  places: Place[]
  filters?: PlaceFilters
  page?: number
  basePath: string
}

const PAGE_SIZE = 12

export function CategoryPage({ title, description, places, filters = {}, page = 1, basePath }: CategoryPageProps) {
  const filtered = filterPlaces(places, filters)
  const shown = filtered.slice(0, page * PAGE_SIZE)
  const hasMore = filtered.length > shown.length

  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(filters)) if (v) qs.set(k, v)
  qs.set('page', String(page + 1))

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-10 md:px-14 md:py-16">
      <SectionHeader as="h1" label={`${filtered.length} ${filtered.length === 1 ? 'pick' : 'picks'}`} title={title} description={description} />
      <Suspense>
        <FilterBar locations={uniqueLocations(places)} tags={uniqueTags(places)} showSort className="mb-10" />
      </Suspense>
      {filtered.length === 0 ? (
        <p className="rounded-[var(--radius-card)] bg-surface-alt p-10 text-center text-muted-foreground">
          Nothing matches yet.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => <PlaceCard key={p.id} place={p} />)}
        </div>
      )}
      {hasMore && (
        <div className="mt-10 text-center">
          <a
            href={`${basePath}?${qs.toString()}`}
            className="inline-flex h-12 items-center rounded-full border border-beige px-8 text-sm font-semibold hover:bg-sand"
          >
            Load more
          </a>
        </div>
      )}
    </section>
  )
}
