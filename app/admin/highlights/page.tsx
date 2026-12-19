import Link from 'next/link'
import { Plus } from 'lucide-react'
import { AdminLayout } from '@/components/admin/admin-layout'
import { HighlightsTable } from '@/components/admin/highlights-table'
import { Button } from '@/components/ui/button'
import { getAllHighlights } from '@/lib/admin-data'

export const metadata = { title: 'Highlights | Admin' }

export default async function AdminHighlightsPage() {
  const highlights = await getAllHighlights()
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-tight">Highlights</h1>
            <p className="text-muted-foreground">{highlights.length} total</p>
          </div>
          <Button asChild>
            <Link href="/admin/highlights/new"><Plus className="mr-2 h-4 w-4" />Add highlight</Link>
          </Button>
        </div>
        <HighlightsTable highlights={highlights} />
      </div>
    </AdminLayout>
  )
}
