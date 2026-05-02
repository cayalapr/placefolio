import { AdminLayout } from '@/components/admin/admin-layout'
import { DraftsTable } from '@/components/admin/drafts-table'
import { getAllPlaceDrafts, getAllActivities } from '@/lib/admin-data'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Drafts | Admin',
}

export default async function DraftsPage() {
  const [placeDrafts, allActivities] = await Promise.all([
    getAllPlaceDrafts(),
    getAllActivities(),
  ])

  // Show activities that are in any non-active state (drafts from agent + archived)
  const activityDrafts = allActivities.filter(a => a.status !== 'active')

  const totalPending =
    placeDrafts.filter(d => d.status === 'draft').length +
    allActivities.filter(a => a.status === 'draft').length

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium tracking-tight">Agent Drafts</h1>
          <p className="text-muted-foreground">
            {totalPending > 0
              ? `${totalPending} draft${totalPending === 1 ? '' : 's'} waiting for review`
              : 'No pending drafts — check back after the next agent run.'}
          </p>
        </div>

        <DraftsTable placeDrafts={placeDrafts} activityDrafts={activityDrafts} />
      </div>
    </AdminLayout>
  )
}
