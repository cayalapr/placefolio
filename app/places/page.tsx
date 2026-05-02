import { CategoryPage } from '@/components/category-page'
import { getPlaces } from '@/lib/data'
import { categoryDescriptions } from '@/lib/types'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Places | My Places',
  description: categoryDescriptions.places,
}

export default async function PlacesPage() {
  const places = await getPlaces('places')

  return (
    <CategoryPage
      title="Places"
      description={categoryDescriptions.places}
      places={places}
    />
  )
}
