import { CategoryPage } from '@/components/category-page'
import { getPlaces } from '@/lib/data'
import { categoryDescriptions } from '@/lib/types'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Drinks | My Places',
  description: categoryDescriptions.drinks,
}

export default async function DrinksPage() {
  const places = await getPlaces('drinks')

  return (
    <CategoryPage
      title="Drinks"
      description={categoryDescriptions.drinks}
      places={places}
    />
  )
}
