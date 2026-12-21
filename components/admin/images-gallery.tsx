'use client'

import { useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { formatDistanceToNow } from 'date-fns'
import { Copy, Check, Trash2, Upload, RefreshCw, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  uploadSiteImage,
  replaceImageUse,
  deleteUnusedImage,
  type ImageUsage,
  type LibraryImage,
} from '@/lib/image-actions'

type Filter = 'all' | ImageUsage | 'unused'

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'place', label: 'Places' },
  { key: 'highlight', label: 'Highlights' },
  { key: 'activity', label: 'Activities' },
  { key: 'about', label: 'About' },
  { key: 'homepage', label: 'Homepage' },
  { key: 'unused', label: 'Unused' },
]

const USAGE_LABEL: Record<ImageUsage, string> = {
  place: 'Place',
  highlight: 'Highlight',
  activity: 'Activity',
  about: 'About',
  homepage: 'Homepage',
}

const isUnused = (img: LibraryImage) => img.isUpload && img.uses.length === 0

function matchesFilter(img: LibraryImage, filter: Filter) {
  if (filter === 'all') return true
  if (filter === 'unused') return isUnused(img)
  return img.uses.some(u => u.usage === filter)
}

function formatBytes(bytes: number | null) {
  if (bytes === null) return 'External'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

interface ImagesGalleryProps {
  images: LibraryImage[]
  uploadsError: string | null
}

export function ImagesGallery({ images, uploadsError }: ImagesGalleryProps) {
  const router = useRouter()
  const [filter, setFilter] = useState<Filter>('all')
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null)
  const [brokenUrls, setBrokenUrls] = useState<Set<string>>(new Set())
  const [error, setError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isPending, startTransition] = useTransition()
  const uploadRef = useRef<HTMLInputElement>(null)
  const replaceRef = useRef<HTMLInputElement>(null)
  // The use row whose Replace button opened the file picker.
  const replaceUseRef = useRef<LibraryImage['uses'][number] | null>(null)

  const counts = useMemo(() => {
    const c = {} as Record<Filter, number>
    for (const f of FILTERS) c[f.key] = images.filter(img => matchesFilter(img, f.key)).length
    return c
  }, [images])

  const visible = useMemo(() => images.filter(img => matchesFilter(img, filter)), [images, filter])
  const selected = selectedUrl ? images.find(img => img.url === selectedUrl) ?? null : null

  function markBroken(url: string) {
    setBrokenUrls(prev => (prev.has(url) ? prev : new Set(prev).add(url)))
  }

  function openImage(url: string) {
    setError(null)
    setCopied(false)
    setConfirmDelete(false)
    setSelectedUrl(url)
  }

  function handleUpload(file: File | undefined) {
    if (!file) return
    const formData = new FormData()
    formData.append('image', file)
    setError(null)
    startTransition(async () => {
      const result = await uploadSiteImage(formData)
      if (result.error) setError(result.error)
      else router.refresh()
      if (uploadRef.current) uploadRef.current.value = ''
    })
  }

  function handleReplace(img: LibraryImage, use: LibraryImage['uses'][number], file: File | undefined) {
    if (!file) return
    const formData = new FormData()
    formData.append('table', use.table)
    formData.append('rowId', use.rowId)
    formData.append('column', use.column)
    formData.append('oldUrl', img.url)
    if (use.sidebarIndex !== undefined) formData.append('sidebarIndex', String(use.sidebarIndex))
    formData.append('file', file)
    setError(null)
    startTransition(async () => {
      const result = await replaceImageUse(formData)
      if (result.error) setError(result.error)
      else router.refresh()
      if (replaceRef.current) replaceRef.current.value = ''
    })
  }

  function handleDelete(img: LibraryImage) {
    setError(null)
    startTransition(async () => {
      const result = await deleteUnusedImage(img.url)
      if (result.error) {
        setError(result.error)
        setConfirmDelete(false)
        return
      }
      setConfirmDelete(false)
      setSelectedUrl(null)
      router.refresh()
    })
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setError('Could not copy. Select the URL and copy it manually.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-muted-foreground">
          {images.length} {images.length === 1 ? 'image' : 'images'} · {counts.unused} unused
          {brokenUrls.size > 0 && ` · ${brokenUrls.size} broken`}
        </div>
        <div>
          <input
            ref={uploadRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => handleUpload(e.target.files?.[0])}
          />
          <Button onClick={() => uploadRef.current?.click()} disabled={isPending}>
            <Upload className="mr-2 h-4 w-4" />
            Upload image
          </Button>
        </div>
      </div>

      {uploadsError && (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          Could not list uploaded files ({uploadsError}). Images used on the site are still shown, but unused uploads are not.
        </div>
      )}

      {error && !selected && (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === f.key
                ? 'bg-foreground text-background'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            }`}
          >
            {f.label}
            <span className="ml-1.5 opacity-70">{counts[f.key]}</span>
          </button>
        ))}
      </div>

      {/* Grid */}
      {visible.length === 0 ? (
        <div className="rounded-lg border border-border p-8 text-center text-sm text-muted-foreground">
          No images match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {visible.map(img => {
            const primary = img.uses[0]
            const usages = Array.from(new Set(img.uses.map(u => u.usage)))
            const broken = brokenUrls.has(img.url)
            return (
              <button
                key={img.url}
                onClick={() => openImage(img.url)}
                className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-background text-left transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="relative aspect-square bg-muted">
                  {broken ? (
                    <div className="flex h-full flex-col items-center justify-center gap-1 text-xs text-muted-foreground">
                      <AlertTriangle className="h-5 w-5" />
                      Failed to load
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element -- arbitrary hosts; plain img lets us detect load failures
                    <img
                      src={img.url}
                      alt=""
                      loading="lazy"
                      onError={() => markBroken(img.url)}
                      className="h-full w-full object-cover"
                    />
                  )}
                  {broken && (
                    <Badge variant="destructive" className="absolute left-2 top-2">Broken</Badge>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1 p-2">
                  <div className="truncate text-sm font-medium">
                    {primary ? primary.title : img.fileName}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {primary ? primary.field : img.host}
                  </div>
                  <div className="mt-auto flex flex-wrap gap-1 pt-1">
                    {usages.map(u => (
                      <Badge key={u} variant="secondary" className="text-[10px]">
                        {USAGE_LABEL[u]}
                      </Badge>
                    ))}
                    {isUnused(img) && (
                      <Badge variant="outline" className="text-[10px]">Unused</Badge>
                    )}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* Detail */}
      <Dialog open={!!selected} onOpenChange={open => !open && setSelectedUrl(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="truncate pr-6">{selected.fileName}</DialogTitle>
                <DialogDescription>
                  {selected.isUpload ? 'Uploaded image' : 'External image'} · {selected.host}
                </DialogDescription>
              </DialogHeader>

              <div className="flex items-center justify-center overflow-hidden rounded-md bg-muted">
                {brokenUrls.has(selected.url) ? (
                  <div className="flex h-48 items-center gap-2 text-sm text-muted-foreground">
                    <AlertTriangle className="h-4 w-4" /> Failed to load
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selected.url}
                    alt=""
                    onError={() => markBroken(selected.url)}
                    className="max-h-72 w-full object-contain"
                  />
                )}
              </div>

              <dl className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Size</dt>
                  <dd>{formatBytes(selected.size)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Uploaded</dt>
                  <dd>
                    {selected.uploadedAt
                      ? formatDistanceToNow(new Date(selected.uploadedAt), { addSuffix: true })
                      : '—'}
                  </dd>
                </div>
              </dl>

              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">URL</div>
                <div className="flex gap-2">
                  <Input readOnly value={selected.url} className="text-xs" onFocus={e => e.target.select()} />
                  <Button variant="outline" size="icon" onClick={() => copyUrl(selected.url)} aria-label="Copy URL">
                    {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs text-muted-foreground">Used in</div>
                {selected.uses.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Not referenced anywhere on the site.</p>
                ) : (
                  <ul className="divide-y divide-border rounded-md border border-border">
                    {selected.uses.map((use, i) => (
                      <li key={`${use.table}-${use.rowId}-${use.column}-${use.sidebarIndex ?? ''}-${i}`} className="flex items-center gap-2 p-2">
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium">{use.title}</div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Badge variant="secondary" className="text-[10px]">{USAGE_LABEL[use.usage]}</Badge>
                            <span className="truncate font-mono">{use.field}</span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isPending}
                          onClick={() => {
                            replaceUseRef.current = use
                            replaceRef.current?.click()
                          }}
                        >
                          <RefreshCw className="mr-1 h-3 w-3" />
                          Replace
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
                <input
                  ref={replaceRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={e => {
                    const use = replaceUseRef.current
                    if (use) handleReplace(selected, use, e.target.files?.[0])
                  }}
                />
              </div>

              {error && (
                <div className="rounded-md border border-destructive/40 bg-destructive/5 p-2 text-sm text-destructive">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-2 border-t border-border pt-4">
                {isUnused(selected) ? (
                  <Button variant="destructive" onClick={() => setConfirmDelete(true)} disabled={isPending}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete image
                  </Button>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {selected.isUpload
                      ? 'Remove every reference before deleting this image.'
                      : 'External images are not stored here, so they cannot be deleted.'}
                  </p>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this image?</AlertDialogTitle>
            <AlertDialogDescription>
              The file will be removed from storage and its link will stop working. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              disabled={isPending || !selected}
              onClick={e => {
                e.preventDefault()
                if (selected) handleDelete(selected)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
