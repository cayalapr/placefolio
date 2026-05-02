import { AdminLayout } from '@/components/admin/admin-layout'
import { HomepageForm } from '@/components/admin/homepage-form'
import { getHomepageSettings, getPlaces } from '@/lib/data'

export default async function AdminHomepagePage() {
  const [settings, allPlaces] = await Promise.all([
    getHomepageSettings(),
    getPlaces(),
  ])

  return (
    <AdminLayout>
      <div className="max-w-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-medium">Homepage Settings</h1>
          <p className="mt-2 text-muted-foreground">
            Customize the hero section and featured places on your homepage.
          </p>
        </div>
        <HomepageForm settings={settings} allPlaces={allPlaces} />
      </div>
    </AdminLayout>
  )
}
