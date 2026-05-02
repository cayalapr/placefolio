import Link from 'next/link'
import { Plus } from 'lucide-react'
import { AdminLayout } from '@/components/admin/admin-layout'
import { ActivitiesTable } from '@/components/admin/activities-table'
import { Button } from '@/components/ui/button'
import { getAllActivities } from '@/lib/admin-data'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Activities | Admin',
}

export default async function ActivitiesPage() {
  const activities = await getAllActivities()

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight">Activities</h1>
            <p className="text-muted-foreground">
              Manage upcoming events and activities.
            </p>
          </div>
          <Button asChild>
            <Link href="/admin/activities/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Activity
            </Link>
          </Button>
        </div>

        <ActivitiesTable activities={activities} />
      </div>
    </AdminLayout>
  )
}
