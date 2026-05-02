import { notFound } from 'next/navigation'
import { AdminLayout } from '@/components/admin/admin-layout'
import { PlaceForm } from '@/components/admin/place-form'
import { getPlaceById } from '@/lib/admin-data'
import type { Metadata } from 'next'

interface PageProps {
  params: Promise<{ id: string }>
}

export const metadata: Metadata = {
  title: 'Edit Place | Admin',
}

export default async function EditPlacePage({ params }: PageProps) {
  const { id } = await params
  const place = await getPlaceById(id)

  if (!place) {
    notFound()
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Edit Place</h1>
          <p className="text-muted-foreground">
            Update the details for &quot;{place.title}&quot;
          </p>
        </div>

        <div className="rounded-lg border border-border p-6">
          <PlaceForm place={place} />
        </div>
      </div>
    </AdminLayout>
  )
}
