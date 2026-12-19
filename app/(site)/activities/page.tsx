import { ActivitiesList } from '@/components/activities-list'
import { SectionHeader } from '@/components/section-header'
import { getPublicActivities } from '@/lib/data'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Activities | Placefolio',
  description: 'Discover upcoming events and activities.',
}

export default async function ActivitiesPage() {
  const activities = await getPublicActivities()

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 md:px-14 md:py-16">
      <SectionHeader
        as="h1"
        label="Events"
        title="Activities"
        description="Upcoming events and experiences worth showing up for."
      />
      <ActivitiesList activities={activities} />
    </div>
  )
}
