import { notFound } from 'next/navigation'
import { AdminLayout } from '@/components/admin/admin-layout'
import { HighlightForm } from '@/components/admin/highlight-form'
import { getHighlightById } from '@/lib/admin-data'

export const metadata = { title: 'Edit Highlight | Admin' }

export default async function EditHighlightPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const highlight = await getHighlightById(id)
  if (!highlight) notFound()
  return (
    <AdminLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-medium tracking-tight">Edit highlight</h1>
        <div className="rounded-lg border border-border p-6"><HighlightForm highlight={highlight} /></div>
      </div>
    </AdminLayout>
  )
}
