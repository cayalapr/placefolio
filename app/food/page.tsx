import { CategoryPage } from '@/components/category-page'
import { getPlaces } from '@/lib/data'
import { categoryDescriptions } from '@/lib/types'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Food | My Places',
  description: categoryDescriptions.food,
}

export default async function FoodPage() {
  const places = await getPlaces('food')

  return (
    <CategoryPage
      title="Food"
      description={categoryDescriptions.food}
      places={places}
    />
  )
}
