'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { deleteHighlight, setHighlightPublished } from '@/app/admin/actions'
import { highlightTypeLabels, type Highlight } from '@/lib/types'

export function HighlightsTable({ highlights }: { highlights: Highlight[] }) {
  const router = useRouter()
  const [pending, start] = useTransition()

  if (highlights.length === 0) {
    return <p className="rounded-lg border border-border p-8 text-center text-muted-foreground">No highlights yet.</p>
  }

  return (
    <div className="divide-y divide-border rounded-lg border border-border">
      {highlights.map((h) => (
        <div key={h.id} className="flex flex-wrap items-center gap-4 p-4">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{h.title}</p>
            <p className="text-sm text-muted-foreground">
              {highlightTypeLabels[h.type]} · week of {h.week_start}
              {h.is_affiliate && ' · affiliate'}
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Switch
              checked={h.is_published}
              disabled={pending}
              onCheckedChange={(v) => start(async () => { await setHighlightPublished(h.id, v); router.refresh() })}
            />
            Published
          </label>
          <Button asChild variant="outline" size="sm"><Link href={`/admin/highlights/${h.id}/edit`}>Edit</Link></Button>
          <Button
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => {
              if (!confirm(`Delete "${h.title}"?`)) return
              start(async () => { await deleteHighlight(h.id); router.refresh() })
            }}
          >
            Delete
          </Button>
        </div>
      ))}
    </div>
  )
}
