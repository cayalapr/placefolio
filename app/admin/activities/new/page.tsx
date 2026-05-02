import { AdminLayout } from '@/components/admin/admin-layout'
import { ActivityForm } from '@/components/admin/activity-form'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'New Activity | Admin',
}

export default function NewActivityPage() {
  return (
    <AdminLayout>
      <div className="max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Create Activity</h1>
          <p className="text-muted-foreground">
            Add a new upcoming event or activity.
          </p>
        </div>

        <ActivityForm />
      </div>
    </AdminLayout>
  )
}
