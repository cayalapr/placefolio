import { AdminLayout } from '@/components/admin/admin-layout'
import { ImagesGallery } from '@/components/admin/images-gallery'
import { getImageLibrary } from '@/lib/image-actions'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Images | Admin',
}

export default async function AdminImagesPage() {
  const { images, uploadsError } = await getImageLibrary()

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Images</h1>
          <p className="text-muted-foreground">Every image used on the site, plus uploaded files that are not in use.</p>
        </div>

        <ImagesGallery images={images} uploadsError={uploadsError} />
      </div>
    </AdminLayout>
  )
}
