import Link from 'next/link'
import { Plus } from 'lucide-react'
import { AdminLayout } from '@/components/admin/admin-layout'
import { PlacesTable } from '@/components/admin/places-table'
import { Button } from '@/components/ui/button'
import { getAllPlaces } from '@/lib/admin-data'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'All Places | Admin',
}

export default async function AdminPlacesPage() {
  const places = await getAllPlaces()

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight">All Places</h1>
            <p className="text-muted-foreground">
              {places.length} {places.length === 1 ? 'entry' : 'entries'} total
            </p>
          </div>
          <Button asChild>
            <Link href="/admin/places/new">
              <Plus className="mr-2 h-4 w-4" />
              Add New Place
            </Link>
          </Button>
        </div>

        <PlacesTable places={places} />
      </div>
    </AdminLayout>
  )
}
