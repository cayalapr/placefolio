import { AdminLayout } from '@/components/admin/admin-layout'
import { ActivityForm } from '@/components/admin/activity-form'
import { getActivityById } from '@/lib/admin-data'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Edit Activity | Admin',
}

export default async function EditActivityPage({ params }: { params: { id: string } }) {
  const activity = await getActivityById(params.id)

  if (!activity) {
    notFound()
  }

  return (
    <AdminLayout>
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Edit Activity</h1>
          <p className="text-muted-foreground">
            Update event details and information.
          </p>
        </div>

        <ActivityForm activity={activity} />
      </div>
    </AdminLayout>
  )
}
