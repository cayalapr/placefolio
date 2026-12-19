import { AdminLayout } from '@/components/admin/admin-layout'
import { HighlightForm } from '@/components/admin/highlight-form'

export const metadata = { title: 'New Highlight | Admin' }

export default function NewHighlightPage() {
  return (
    <AdminLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-medium tracking-tight">Add highlight</h1>
        <div className="rounded-lg border border-border p-6"><HighlightForm /></div>
      </div>
    </AdminLayout>
  )
}
