import Link from 'next/link'
import { Plus, MapPin, Utensils, Wine, FileText, Calendar, FileEdit } from 'lucide-react'
import { AdminLayout } from '@/components/admin/admin-layout'
import { PlacesTable } from '@/components/admin/places-table'
import { ActivitiesTable } from '@/components/admin/activities-table'
import { LogsViewer } from '@/components/admin/logs-viewer'
import { Button } from '@/components/ui/button'
import { getAllPlaces, getAllActivities, getPendingDraftsCount } from '@/lib/admin-data'
import { getLogs, clearLogs } from '@/lib/log-actions'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Admin | My Places',
}

export default async function AdminDashboardPage() {
  // Safely fetch places, defaulting to empty array if query fails
  let places: any[] = []
  try {
    places = await getAllPlaces()
  } catch (error) {
    console.error('[Admin] Failed to fetch places:', error)
    places = []
  }

  // Safely fetch activities
  let activities: any[] = []
  try {
    activities = await getAllActivities()
  } catch (error) {
    console.error('[Admin] Failed to fetch activities:', error)
    activities = []
  }

  let pendingDrafts = 0
  try {
    pendingDrafts = await getPendingDraftsCount()
  } catch (error) {
    console.error('[Admin] Failed to fetch pending drafts count:', error)
  }
  
  // Safely fetch logs, defaulting to empty array if table doesn't exist
  let logs = []
  try {
    logs = await getLogs(50)
  } catch (error) {
    console.error('[Admin] Failed to fetch logs:', error)
    logs = []
  }

  const stats = {
    total: places.length,
    places: places.filter(p => p.category === 'places').length,
    food: places.filter(p => p.category === 'food').length,
    drinks: places.filter(p => p.category === 'drinks').length,
    activities: activities.length,
    upcomingActivities: activities.filter(a => new Date(a.date) > new Date()).length,
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Tabs */}
        <div className="flex gap-4 border-b border-border">
          <button className="px-4 py-2 font-medium text-foreground border-b-2 border-foreground">
            Dashboard
          </button>
          <Link 
            href="#logs-section"
            className="px-4 py-2 font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Logs
          </Link>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">
              Manage your places, restaurants, and bars.
            </p>
          </div>
          <Button asChild>
            <Link href="/admin/places/new">
              <Plus className="mr-2 h-4 w-4" />
              Add New Place
            </Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-muted p-2">
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Total Places</p>
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-muted p-2">
                <MapPin className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{stats.places}</p>
                <p className="text-sm text-muted-foreground">Places</p>
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-muted p-2">
                <Utensils className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{stats.food}</p>
                <p className="text-sm text-muted-foreground">Restaurants</p>
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-muted p-2">
                <Wine className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{stats.drinks}</p>
                <p className="text-sm text-muted-foreground">Bars</p>
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-muted p-2">
                <Calendar className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{stats.upcomingActivities}</p>
                <p className="text-sm text-muted-foreground">Upcoming Events</p>
              </div>
            </div>
          </div>
          <Link href="/admin/drafts" className="rounded-lg border border-border p-4 hover:bg-muted/30 transition-colors">
            <div className="flex items-center gap-3">
              <div className="rounded-md bg-muted p-2">
                <FileEdit className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{pendingDrafts}</p>
                <p className="text-sm text-muted-foreground">Pending Drafts</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Recent Places */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-medium">Recent Places</h2>
            <Link 
              href="/admin/places" 
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              View all
            </Link>
          </div>
          <PlacesTable places={places.slice(0, 5)} />
        </div>

        {/* Upcoming Activities */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-medium">Upcoming Activities</h2>
            <Link 
              href="/admin/activities" 
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              View all
            </Link>
          </div>
          <ActivitiesTable 
            activities={activities
              .filter(a => new Date(a.date) > new Date())
              .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
              .slice(0, 5)
            } 
          />
        </div>

        {/* Logs Section */}
        <div id="logs-section" className="scroll-mt-8">
          <h2 className="text-xl font-medium mb-4">System Logs</h2>
          <LogsViewer 
            initialLogs={logs} 
            onClear={clearLogs}
          />
        </div>
      </div>
    </AdminLayout>
  )
}
