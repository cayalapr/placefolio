'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { createHighlight, updateHighlight } from '@/app/admin/actions'
import type { Highlight } from '@/lib/types'

export function HighlightForm({ highlight }: { highlight?: Highlight }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [affiliate, setAffiliate] = useState(highlight?.is_affiliate ?? false)
  const [published, setPublished] = useState(highlight?.is_published ?? false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const formData = new FormData(e.currentTarget)
    formData.set('is_affiliate', affiliate ? 'on' : 'off')
    formData.set('is_published', published ? 'on' : 'off')
    if (highlight?.image_url) formData.set('existing_image_url', highlight.image_url)
    const result = highlight ? await updateHighlight(highlight.id, formData) : await createHighlight(formData)
    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }
    router.push('/admin/highlights')
    router.refresh()
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {error && <p className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" name="title" required defaultValue={highlight?.title} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <select
            id="type"
            name="type"
            defaultValue={highlight?.type ?? 'product'}
            className="h-11 w-full rounded-full border border-input bg-background px-4 text-sm"
          >
            <option value="product">Product</option>
            <option value="service">Service</option>
            <option value="activity">Activity</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="week_start">Week starting</Label>
          <Input id="week_start" name="week_start" type="date" defaultValue={highlight?.week_start} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="price_label">Price</Label>
          <Input id="price_label" name="price_label" placeholder="$, $$ or $$$" defaultValue={highlight?.price_label ?? ''} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="summary">Summary (one line)</Label>
        <Input id="summary" name="summary" defaultValue={highlight?.summary ?? ''} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="body">Why I recommend it</Label>
        <Textarea id="body" name="body" rows={6} defaultValue={highlight?.body ?? ''} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="image">Image</Label>
        <Input id="image" name="image" type="file" accept="image/*" />
        {highlight?.image_url && <p className="text-xs text-muted-foreground">Current image kept unless you upload a new one.</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="cta_label">Button label</Label>
          <Input id="cta_label" name="cta_label" placeholder="Get it" defaultValue={highlight?.cta_label ?? ''} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cta_url">Button URL</Label>
          <Input id="cta_url" name="cta_url" type="url" defaultValue={highlight?.cta_url ?? ''} />
        </div>
      </div>

      <div className="flex flex-wrap gap-8">
        <label className="flex items-center gap-3 text-sm">
          <Switch checked={affiliate} onCheckedChange={setAffiliate} /> Affiliate link
        </label>
        <label className="flex items-center gap-3 text-sm">
          <Switch checked={published} onCheckedChange={setPublished} /> Published
        </label>
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={loading}>{loading ? 'Saving...' : highlight ? 'Save changes' : 'Create highlight'}</Button>
        <Button type="button" variant="outline" onClick={() => router.push('/admin/highlights')}>Cancel</Button>
      </div>
    </form>
  )
}
