import { CategoryPage } from '@/components/category-page'
import { getPlaces } from '@/lib/data'
import { categoryDescriptions } from '@/lib/types'
import type { PlaceFilters } from '@/lib/places-filter'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Food | Placefolio',
  description: categoryDescriptions.food,
}

export default async function FoodPage({
  searchParams,
}: {
  searchParams: Promise<PlaceFilters & { page?: string }>
}) {
  const { page, ...filters } = await searchParams
  const places = await getPlaces('food')

  return (
    <CategoryPage
      title="Food"
      description={categoryDescriptions.food}
      places={places}
      filters={filters}
      page={Math.max(1, Number(page) || 1)}
      basePath="/food"
    />
  )
}
