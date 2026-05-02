import { AdminLayout } from '@/components/admin/admin-layout'
import { PlaceForm } from '@/components/admin/place-form'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'New Place | Admin',
}

export default function NewPlacePage() {
  return (
    <AdminLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Add New Place</h1>
          <p className="text-muted-foreground">
            Create a new place, restaurant, or bar entry.
          </p>
        </div>

        <div className="rounded-lg border border-border p-6">
          <PlaceForm />
        </div>
      </div>
    </AdminLayout>
  )
}
