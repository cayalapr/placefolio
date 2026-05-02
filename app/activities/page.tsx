import { ActivitiesList } from '@/components/activities-list'
import { getAllActivities } from '@/lib/admin-data'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Activities',
  description: 'Discover upcoming events and activities.',
}

export default async function ActivitiesPage() {
  const activities = await getAllActivities()

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-12 space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">Activities</h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Discover upcoming events and activities. Join us for experiences worth remembering.
          </p>
        </div>

        <ActivitiesList activities={activities} />
      </div>
    </main>
  )
}
