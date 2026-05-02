import { AdminLayout } from '@/components/admin/admin-layout'
import { AboutForm } from '@/components/admin/about-form'
import { getAboutMeAdmin } from '@/lib/admin-data'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About Page | Admin',
}

export default async function AdminAboutPage() {
  const aboutMe = await getAboutMeAdmin()

  return (
    <AdminLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">About Page</h1>
          <p className="text-muted-foreground">
            Edit your public About page content.
          </p>
        </div>

        <div className="rounded-lg border border-border p-6">
          <AboutForm aboutMe={aboutMe} />
        </div>
      </div>
    </AdminLayout>
  )
}
