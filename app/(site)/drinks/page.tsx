import { CategoryPage } from '@/components/category-page'
import { getPlaces } from '@/lib/data'
import { categoryDescriptions } from '@/lib/types'
import type { PlaceFilters } from '@/lib/places-filter'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Drinks | Placefolio',
  description: categoryDescriptions.drinks,
}

export default async function DrinksPage({
  searchParams,
}: {
  searchParams: Promise<PlaceFilters & { page?: string }>
}) {
  const { page, ...filters } = await searchParams
  const places = await getPlaces('drinks')

  return (
    <CategoryPage
      title="Drinks"
      description={categoryDescriptions.drinks}
      places={places}
      filters={filters}
      page={Math.max(1, Number(page) || 1)}
      basePath="/drinks"
    />
  )
}
