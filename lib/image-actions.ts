'use server'

import { revalidatePath } from 'next/cache'
import { put, list, del } from '@vercel/blob'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/admin-session'
import { sanitizeFilename } from '@/lib/utils'
import { addLog } from '@/lib/logger'

// Site images live in two places: image URLs stored on content rows (Supabase),
// and the uploaded files themselves (Vercel Blob, public store). This module
// joins the two so the admin can see what is used, what is orphaned, and act on it.

export type ImageUsage = 'place' | 'highlight' | 'activity' | 'about' | 'homepage'

/** One reference to an image URL, as shown in the admin and by agent tools. */
export interface SiteImageRef {
  url: string
  usage: ImageUsage
  title: string
  field: string
}

/** A reference plus the row/column needed to replace it. Server-internal detail, safe to send to the admin client. */
export interface ImageUse extends SiteImageRef {
  table: 'places' | 'highlights' | 'activities' | 'about_me' | 'homepage_settings'
  rowId: string
  column: string
  /** Index into places.sidebar_ctas when the reference is a sidebar CTA image. */
  sidebarIndex?: number
}

export interface LibraryImage {
  url: string
  host: string
  fileName: string
  /** Bytes, for files in our upload store. Null for external URLs. */
  size: number | null
  uploadedAt: string | null
  /** True when the file lives in our upload store (so it can be deleted). */
  isUpload: boolean
  uses: ImageUse[]
}

type ActionResult = { success?: boolean; error?: string; url?: string }

const MAX_IMAGE_BYTES = 10 * 1024 * 1024
const IMAGE_PATH = /\.(png|jpe?g|gif|webp|avif|svg)$/i
const BLOB_HOST_SUFFIX = '.public.blob.vercel-storage.com'

// Only these (table, column) pairs can be replaced from the library.
const REPLACEABLE: { table: ImageUse['table']; column: string }[] = [
  { table: 'places', column: 'header_image_url' },
  { table: 'places', column: 'sidebar_ctas' },
  { table: 'highlights', column: 'image_url' },
  { table: 'activities', column: 'image_url' },
  { table: 'about_me', column: 'profile_image_url' },
  { table: 'homepage_settings', column: 'hero_image_url' },
]

function isReplaceable(table: string, column: string) {
  return REPLACEABLE.some(t => t.table === table && t.column === column)
}

function isBlobUrl(url: string) {
  try {
    return new URL(url).hostname.endsWith(BLOB_HOST_SUFFIX)
  } catch {
    return false
  }
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname
  } catch {
    return 'unknown'
  }
}

function fileNameOf(url: string) {
  try {
    const last = new URL(url).pathname.split('/').filter(Boolean).pop() ?? ''
    return decodeURIComponent(last) || url
  } catch {
    return url
  }
}

function usesFor(url: string | null | undefined, use: Omit<ImageUse, 'url'>): ImageUse[] {
  return url ? [{ ...use, url }] : []
}

/** Every image URL stored on places, highlights, activities, about_me and homepage_settings. */
async function collectImageUses(): Promise<ImageUse[]> {
  const db = await createAdminClient()
  const [places, highlights, activities, about, homepage] = await Promise.all([
    db.from('places').select('id,title,header_image_url,sidebar_ctas'),
    db.from('highlights').select('id,title,image_url'),
    db.from('activities').select('id,title,image_url'),
    db.from('about_me').select('id,title,profile_image_url'),
    db.from('homepage_settings').select('id,hero_title,hero_image_url'),
  ])
  for (const r of [places, highlights, activities, about, homepage]) {
    if (r.error) throw new Error(r.error.message)
  }

  const uses: ImageUse[] = []

  for (const p of (places.data ?? []) as {
    id: string
    title: string
    header_image_url: string | null
    sidebar_ctas: { imageUrl?: string }[] | null
  }[]) {
    uses.push(...usesFor(p.header_image_url, {
      usage: 'place', title: p.title, field: 'header_image_url',
      table: 'places', rowId: p.id, column: 'header_image_url',
    }))
    ;(p.sidebar_ctas ?? []).forEach((cta, i) => {
      uses.push(...usesFor(cta?.imageUrl, {
        usage: 'place', title: p.title, field: `sidebar_ctas[${i}].imageUrl`,
        table: 'places', rowId: p.id, column: 'sidebar_ctas', sidebarIndex: i,
      }))
    })
  }

  for (const h of (highlights.data ?? []) as { id: string; title: string; image_url: string | null }[]) {
    uses.push(...usesFor(h.image_url, {
      usage: 'highlight', title: h.title, field: 'image_url',
      table: 'highlights', rowId: h.id, column: 'image_url',
    }))
  }

  for (const a of (activities.data ?? []) as { id: string; title: string; image_url: string | null }[]) {
    uses.push(...usesFor(a.image_url, {
      usage: 'activity', title: a.title, field: 'image_url',
      table: 'activities', rowId: a.id, column: 'image_url',
    }))
  }

  for (const a of (about.data ?? []) as { id: string; title: string | null; profile_image_url: string | null }[]) {
    uses.push(...usesFor(a.profile_image_url, {
      usage: 'about', title: a.title || 'About page', field: 'profile_image_url',
      table: 'about_me', rowId: a.id, column: 'profile_image_url',
    }))
  }

  for (const h of (homepage.data ?? []) as { id: string; hero_title: string | null; hero_image_url: string | null }[]) {
    uses.push(...usesFor(h.hero_image_url, {
      usage: 'homepage', title: h.hero_title || 'Homepage hero', field: 'hero_image_url',
      table: 'homepage_settings', rowId: h.id, column: 'hero_image_url',
    }))
  }

  return uses
}

/** Every image URL used on the site, one entry per reference. Reusable by agent tools. */
export async function listSiteImages(): Promise<SiteImageRef[]> {
  const uses = await collectImageUses()
  return uses.map(({ url, usage, title, field }) => ({ url, usage, title, field }))
}

interface UploadedBlob {
  url: string
  pathname: string
  size: number
  uploadedAt: string
}

/** Image files in the upload store, across all pages of the listing. */
async function listUploads(): Promise<UploadedBlob[]> {
  const out: UploadedBlob[] = []
  let cursor: string | undefined
  do {
    const page = await list({ limit: 1000, cursor })
    for (const b of page.blobs) {
      if (!IMAGE_PATH.test(b.pathname)) continue
      out.push({
        url: b.url,
        pathname: b.pathname,
        size: b.size,
        uploadedAt: new Date(b.uploadedAt).toISOString(),
      })
    }
    cursor = page.hasMore ? page.cursor : undefined
  } while (cursor)
  return out
}

/**
 * The gallery data: every image used on the site plus every uploaded file,
 * merged by URL. Uploaded files with no uses are the "Unused" set.
 */
export async function getImageLibrary(): Promise<{ images: LibraryImage[]; uploadsError: string | null }> {
  await requireAdmin()
  const uses = await collectImageUses()

  let uploads: UploadedBlob[] = []
  let uploadsError: string | null = null
  try {
    uploads = await listUploads()
  } catch (err) {
    uploadsError = err instanceof Error ? err.message : 'Could not list uploaded files'
  }

  const usesByUrl = new Map<string, ImageUse[]>()
  for (const u of uses) usesByUrl.set(u.url, [...(usesByUrl.get(u.url) ?? []), u])

  const images = new Map<string, LibraryImage>()
  for (const b of uploads) {
    images.set(b.url, {
      url: b.url,
      host: hostOf(b.url),
      fileName: b.pathname.split('/').pop() ?? b.pathname,
      size: b.size,
      uploadedAt: b.uploadedAt,
      isUpload: true,
      uses: usesByUrl.get(b.url) ?? [],
    })
  }
  for (const [url, urlUses] of usesByUrl) {
    if (images.has(url)) continue
    images.set(url, {
      url,
      host: hostOf(url),
      fileName: fileNameOf(url),
      size: null,
      uploadedAt: null,
      isUpload: false,
      uses: urlUses,
    })
  }

  // Unused uploads first (most actionable), then used, then external URLs.
  const rank = (img: LibraryImage) => (img.isUpload && img.uses.length === 0 ? 0 : img.uses.length ? 1 : 2)
  const sorted = Array.from(images.values()).sort(
    (a, b) => rank(a) - rank(b) || a.fileName.localeCompare(b.fileName)
  )

  return { images: sorted, uploadsError }
}

/** Validates and stores an image in the public upload store. */
async function storeImage(file: FormDataEntryValue | null): Promise<{ url: string } | { error: string }> {
  if (!(file instanceof File) || file.size === 0) return { error: 'Choose an image file' }
  if (!file.type.startsWith('image/')) return { error: 'File must be an image' }
  if (file.size > MAX_IMAGE_BYTES) return { error: 'Image must be 10 MB or smaller' }

  const blob = await put(`images/${Date.now()}-${sanitizeFilename(file.name)}`, file, { access: 'public' })
  return { url: blob.url }
}

/** Upload a new image to the library. It appears as Unused until something references it. */
export async function uploadSiteImage(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin()
    const stored = await storeImage(formData.get('image'))
    if ('error' in stored) return { error: stored.error }

    await addLog({
      level: 'info',
      category: 'image_upload',
      message: 'Uploaded image from the image library',
      details: { url: stored.url },
    })
    revalidatePath('/admin/images')
    return { success: true, url: stored.url }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Upload failed' }
  }
}

/**
 * Point one existing reference at a newly uploaded image. `oldUrl` must still be
 * the value stored there, so a stale page cannot overwrite a newer change.
 * The previous file is left in the upload store and shows up as Unused.
 */
export async function replaceImageUse(formData: FormData): Promise<ActionResult> {
  try {
    await requireAdmin()

    const table = String(formData.get('table') ?? '')
    const column = String(formData.get('column') ?? '')
    const rowId = String(formData.get('rowId') ?? '')
    const oldUrl = String(formData.get('oldUrl') ?? '')
    const sidebarIndexRaw = formData.get('sidebarIndex')

    if (!isReplaceable(table, column) || !rowId || !oldUrl) return { error: 'Unknown image location' }

    const db = await createAdminClient()

    if (column === 'sidebar_ctas') {
      const idx = Number(sidebarIndexRaw)
      if (!Number.isInteger(idx) || idx < 0) return { error: 'Unknown sidebar card' }

      const { data, error } = await db.from('places').select('sidebar_ctas').eq('id', rowId).single()
      if (error) return { error: error.message }
      const ctas = ((data?.sidebar_ctas ?? []) as Record<string, unknown>[])
      if (!ctas[idx] || ctas[idx].imageUrl !== oldUrl) {
        return { error: 'This image changed since the page loaded. Refresh and try again.' }
      }

      const stored = await storeImage(formData.get('file'))
      if ('error' in stored) return { error: stored.error }

      const next = ctas.map((cta, i) => (i === idx ? { ...cta, imageUrl: stored.url } : cta))
      const { error: updateError } = await db.from('places').update({ sidebar_ctas: next }).eq('id', rowId)
      if (updateError) return { error: updateError.message }
      return finishReplace(stored.url, table, rowId, column)
    }

    const { data, error } = await db.from(table).select('*').eq('id', rowId).single()
    if (error) return { error: error.message }
    if ((data as Record<string, unknown> | null)?.[column] !== oldUrl) {
      return { error: 'This image changed since the page loaded. Refresh and try again.' }
    }

    const stored = await storeImage(formData.get('file'))
    if ('error' in stored) return { error: stored.error }

    const { error: updateError } = await db.from(table).update({ [column]: stored.url }).eq('id', rowId)
    if (updateError) return { error: updateError.message }
    return finishReplace(stored.url, table, rowId, column)
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Replace failed' }
  }
}

async function finishReplace(url: string, table: string, rowId: string, column: string): Promise<ActionResult> {
  await addLog({
    level: 'info',
    category: 'image_upload',
    message: `Replaced image on ${table}.${column}`,
    details: { rowId, url },
  })
  // The image is shown on public pages, so refresh them as well as the admin.
  revalidatePath('/', 'layout')
  revalidatePath('/admin/images')
  return { success: true, url }
}

/** Delete an uploaded file, but only if nothing on the site or in agent drafts still references it. */
export async function deleteUnusedImage(url: string): Promise<ActionResult> {
  try {
    await requireAdmin()
    if (!isBlobUrl(url)) return { error: 'Only uploaded images can be deleted' }

    const uses = await collectImageUses()
    if (uses.some(u => u.url === url)) return { error: 'This image is still in use' }

    // Agent drafts can hold image URLs inside their research JSON, which is not a column we can index.
    const db = await createAdminClient()
    const { data: drafts, error: draftsError } = await db.from('place_drafts').select('research')
    if (draftsError) return { error: draftsError.message }
    if ((drafts ?? []).some(d => JSON.stringify(d.research ?? {}).includes(url))) {
      return { error: 'This image is referenced by an agent draft' }
    }

    await del(url)
    await addLog({
      level: 'info',
      category: 'image_upload',
      message: 'Deleted unused image',
      details: { url },
    })
    revalidatePath('/admin/images')
    return { success: true }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Delete failed' }
  }
}
