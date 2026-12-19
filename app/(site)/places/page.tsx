import { CategoryPage } from '@/components/category-page'
import { getPlaces } from '@/lib/data'
import { categoryDescriptions } from '@/lib/types'
import type { PlaceFilters } from '@/lib/places-filter'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Places | Placefolio',
  description: categoryDescriptions.places,
}

export default async function PlacesPage({
  searchParams,
}: {
  searchParams: Promise<PlaceFilters & { page?: string }>
}) {
  const { page, ...filters } = await searchParams
  const places = await getPlaces('places')

  return (
    <CategoryPage
      title="Places"
      description={categoryDescriptions.places}
      places={places}
      filters={filters}
      page={Math.max(1, Number(page) || 1)}
      basePath="/places"
    />
  )
}
