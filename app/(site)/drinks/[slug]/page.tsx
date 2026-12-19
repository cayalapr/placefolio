import { notFound } from 'next/navigation'
import { PlaceDetail } from '@/components/place-detail'
import { getPlaceBySlug, getRelatedPlaces } from '@/lib/data'
import type { Metadata } from 'next'

// Dynamic page - data comes from database
export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const place = await getPlaceBySlug(slug, 'drinks')

  if (!place) {
    return { title: 'Not Found' }
  }

  return {
    title: `${place.title} | Placefolio`,
    description: place.subtitle || `A bar worth visiting`,
  }
}

export default async function DrinksDetailPage({ params }: PageProps) {
  const { slug } = await params
  const place = await getPlaceBySlug(slug, 'drinks')

  if (!place) {
    notFound()
  }

  const related = await getRelatedPlaces(place)

  return <PlaceDetail place={place} related={related} />
}
