import { z } from 'zod/v4'
import { createAdminClient } from '@/lib/supabase/admin'
import { generateSlug } from '@/lib/utils'
import { assertPublicUrl } from '@/lib/agents/url-safety'
import { getAgent } from '@/lib/agents/registry'
import { UiBlockInput, type UiBlock, type PreviewT } from '@/lib/agents/ui'
import type { ToolOutput } from '@/lib/agents/types'

export interface ToolContext {
  /** Origin of the running site, used by fetch_site_page */
  origin: string
  agentId: string
}

export interface CustomTool<S extends z.ZodType = z.ZodType> {
  name: string
  description: string
  /** read: only reads. draft: creates or edits unpublished drafts/notes. Nothing here publishes. */
  kind: 'read' | 'draft'
  schema: S
  run: (input: z.infer<S>, ctx: ToolContext) => Promise<ToolOutput>
}

function tool<S extends z.ZodType>(t: CustomTool<S>): CustomTool {
  return t as unknown as CustomTool
}

const clean = (s: string) => s.replace(/[,()%*\\]/g, ' ').trim()

// ---------- read tools ----------

const listContent = tool({
  name: 'list_content',
  kind: 'read',
  description:
    'List published or draft site content as compact rows (no long text). kind: places (Places, Food, Drinks), highlights, activities, or drafts (admin place drafts). Use get_place for a full entry.',
  schema: z.object({
    kind: z.enum(['places', 'highlights', 'activities', 'drafts']),
    category: z.enum(['places', 'food', 'drinks']).optional().describe('Only for kind=places'),
    limit: z.number().int().min(1).max(200).default(100),
  }),
  async run({ kind, category, limit }) {
    const db = await createAdminClient()
    let rows: unknown[] = []
    if (kind === 'places') {
      let q = db.from('places').select('id,slug,category,title,subtitle,location_label,tags,price_label,google_maps_url,created_at').order('created_at', { ascending: false }).limit(limit)
      if (category) q = q.eq('category', category)
      rows = (await q).data ?? []
    } else if (kind === 'highlights') {
      rows = (await db.from('highlights').select('id,slug,type,title,week_start,is_published,is_affiliate,price_label,cta_url').order('week_start', { ascending: false }).limit(limit)).data ?? []
    } else if (kind === 'activities') {
      rows = (await db.from('activities').select('id,title,date,location,status,is_featured').order('date', { ascending: false }).limit(limit)).data ?? []
    } else {
      rows = (await db.from('place_drafts').select('id,title,category,place_name,address,tags,status,created_at').order('created_at', { ascending: false }).limit(limit)).data ?? []
    }
    return { ok: true, summary: `${rows.length} ${kind}`, data: rows }
  },
})

const getPlace = tool({
  name: 'get_place',
  kind: 'read',
  description: 'Get one published place with its full body, CTAs and fields, by id or slug.',
  schema: z.object({ id_or_slug: z.string() }),
  async run({ id_or_slug }) {
    const db = await createAdminClient()
    const col = /^[0-9a-f-]{36}$/i.test(id_or_slug) ? 'id' : 'slug'
    const { data } = await db.from('places').select('*').eq(col, id_or_slug).limit(1).maybeSingle()
    if (!data) return { ok: false, summary: 'Not found' }
    return { ok: true, summary: data.title, data }
  },
})

const searchArchive = tool({
  name: 'search_archive',
  kind: 'read',
  description:
    'Repeat check: search everything shared or considered (places, drafts, highlights, activities) by name, address, Maps URL or other URL fragment. Returns matches with where they appear.',
  schema: z.object({ query: z.string().min(2) }),
  async run({ query }) {
    const db = await createAdminClient()
    const q = `%${clean(query)}%`
    const [places, drafts, highlights, activities] = await Promise.all([
      db.from('places').select('id,slug,category,title,location_label,google_maps_url,created_at').or(`title.ilike.${q},subtitle.ilike.${q},location_label.ilike.${q},google_maps_url.ilike.${q}`).limit(15),
      db.from('place_drafts').select('id,title,place_name,address,status,created_at').or(`title.ilike.${q},place_name.ilike.${q},address.ilike.${q}`).limit(15),
      db.from('highlights').select('id,slug,title,type,week_start,is_published,cta_url').or(`title.ilike.${q},cta_url.ilike.${q}`).limit(15),
      db.from('activities').select('id,title,location,date,status').or(`title.ilike.${q},location.ilike.${q}`).limit(15),
    ])
    const data = {
      places: places.data ?? [],
      drafts: drafts.data ?? [],
      highlights: highlights.data ?? [],
      activities: activities.data ?? [],
    }
    const n = Object.values(data).reduce((s, a) => s + a.length, 0)
    return { ok: true, summary: `${n} match${n === 1 ? '' : 'es'} for "${query}"`, data }
  },
})

const listDrafts = tool({
  name: 'list_drafts',
  kind: 'read',
  description: 'List pending admin place drafts with their research data (ctas, sidebar_ctas, maps link).',
  schema: z.object({}),
  async run() {
    const db = await createAdminClient()
    const { data } = await db.from('place_drafts').select('id,title,category,place_name,address,tags,research,created_at').eq('status', 'draft').order('created_at', { ascending: false }).limit(50)
    return { ok: true, summary: `${data?.length ?? 0} pending drafts`, data }
  },
})

const listLinks = tool({
  name: 'list_links',
  kind: 'read',
  description: 'List every outbound URL and image URL used by places, highlights and activities, with where it is used. Feed these to check_url.',
  schema: z.object({}),
  async run() {
    const db = await createAdminClient()
    const [places, highlights, activities] = await Promise.all([
      db.from('places').select('id,title,header_image_url,google_maps_url,ctas,sidebar_ctas'),
      db.from('highlights').select('id,title,image_url,cta_url,is_published'),
      db.from('activities').select('id,title,image_url,registration_url,status'),
    ])
    const rows: { where: string; title: string; field: string; url: string }[] = []
    const add = (where: string, title: string, field: string, url?: string | null) => { if (url) rows.push({ where, title, field, url }) }
    for (const p of places.data ?? []) {
      add('place', p.title, 'header_image', p.header_image_url)
      add('place', p.title, 'google_maps_url', p.google_maps_url)
      for (const c of (p.ctas ?? []) as { label: string; url: string }[]) add('place', p.title, `cta:${c.label}`, c.url)
      for (const c of (p.sidebar_ctas ?? []) as { title: string; buttonUrl: string }[]) add('place', p.title, `sidebar:${c.title}`, c.buttonUrl)
    }
    for (const h of highlights.data ?? []) { add('highlight', h.title, 'image', h.image_url); add('highlight', h.title, 'cta_url', h.cta_url) }
    for (const a of activities.data ?? []) { add('activity', a.title, 'image', a.image_url); add('activity', a.title, 'registration_url', a.registration_url) }
    return { ok: true, summary: `${rows.length} links`, data: rows }
  },
})

const auditContent = tool({
  name: 'audit_content',
  kind: 'read',
  description: 'Deterministic content health scan: places missing image, location label, tags or price, thin body or subtitle, affiliate CTAs without the affiliate flag, and highlights missing image or CTA.',
  schema: z.object({}),
  async run() {
    const db = await createAdminClient()
    const [places, highlights] = await Promise.all([
      db.from('places').select('id,title,category,subtitle,body,header_image_url,location_label,tags,price_label,sidebar_ctas'),
      db.from('highlights').select('id,title,image_url,cta_url,is_affiliate,is_published'),
    ])
    const issues: { item: string; kind: string; problem: string }[] = []
    for (const p of places.data ?? []) {
      const add = (problem: string) => issues.push({ item: `${p.category}/${p.title}`, kind: 'place', problem })
      if (!p.header_image_url) add('missing header image')
      if (!p.subtitle) add('missing subtitle')
      if ((p.body ?? '').length < 200) add(`thin body (${(p.body ?? '').length} chars)`)
      if (!p.location_label) add('missing location_label')
      if (!p.tags?.length) add('missing tags')
      if (!p.price_label) add('missing price_label')
    }
    for (const h of highlights.data ?? []) {
      const add = (problem: string) => issues.push({ item: h.title, kind: 'highlight', problem })
      if (!h.image_url) add('missing image')
      if (!h.cta_url) add('missing CTA url')
    }
    return { ok: true, summary: `${issues.length} issues`, data: issues }
  },
})

const checkUrl = tool({
  name: 'check_url',
  kind: 'read',
  description: 'Check whether a public URL loads. Returns status, final URL after redirects and content type. Blocked or bot-protected sites should be reported as "could not verify", not broken.',
  schema: z.object({ url: z.string().url() }),
  async run({ url }) {
    try {
      await assertPublicUrl(url)
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), 8000)
      const headers = { 'user-agent': 'PlacefolioLinkChecker/1.0' }
      let res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: ctrl.signal, headers })
      if (res.status === 405 || res.status === 403 || res.status === 501) {
        res = await fetch(url, { method: 'GET', redirect: 'follow', signal: ctrl.signal, headers })
      }
      clearTimeout(timer)
      const data = { status: res.status, ok: res.ok, final_url: res.url, redirected: res.redirected, content_type: res.headers.get('content-type') }
      return { ok: true, summary: `${res.status} ${new URL(url).hostname}`, data }
    } catch (e) {
      return { ok: true, summary: `could not verify ${url}`, data: { error: e instanceof Error ? e.message : String(e), verdict: 'could not verify' } }
    }
  },
})

const fetchSitePage = tool({
  name: 'fetch_site_page',
  kind: 'read',
  description: 'Fetch one page of the live Placefolio site (for example "/", "/places", "/highlights") as simplified HTML with scripts and styles removed, so you can review structure, classes, copy and images.',
  schema: z.object({ path: z.string().regex(/^\/[^/].*|^\/$/, 'path must start with /') }),
  async run({ path }, ctx) {
    const res = await fetch(new URL(path, ctx.origin), { headers: { 'user-agent': 'PlacefolioDesigner/1.0' } })
    const html = await res.text()
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<svg[\s\S]*?<\/svg>/gi, '<svg/>')
      .replace(/\s+/g, ' ')
      .slice(0, 30000)
    return { ok: res.ok, summary: `${res.status} ${path} (${text.length} chars)`, data: text }
  },
})

const listAgentNotes = tool({
  name: 'list_agent_notes',
  kind: 'read',
  description: 'List saved notes (backlog, decisions, builder prompts) written by agents.',
  schema: z.object({}),
  async run() {
    const db = await createAdminClient()
    const { data } = await db.from('agent_notes').select('id,title,body,author_agent,updated_at').order('updated_at', { ascending: false }).limit(50)
    return { ok: true, summary: `${data?.length ?? 0} notes`, data }
  },
})

// ---------- draft tools (never publish) ----------

const createPlaceDraft = tool({
  name: 'create_place_draft',
  kind: 'draft',
  description:
    'Create an UNPUBLISHED place draft for Carlos to review in Admin > Drafts. Use only facts Carlos gave you or that are in the data; list unknowns in needs_info instead of inventing them.',
  schema: z.object({
    title: z.string().min(2),
    subtitle: z.string().optional(),
    body: z.string().min(20),
    category: z.enum(['places', 'food', 'drinks']),
    place_name: z.string().optional(),
    address: z.string().optional().describe('Becomes the location label when approved'),
    tags: z.array(z.string()).default([]),
    price_label: z.string().optional(),
    google_maps_url: z.string().url().optional(),
    ctas: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
    needs_info: z.array(z.string()).default([]),
    sources: z.array(z.string()).default([]),
  }),
  async run(i, ctx) {
    const db = await createAdminClient()
    const { data, error } = await db
      .from('place_drafts')
      .insert({
        title: i.title,
        subtitle: i.subtitle ?? null,
        body: i.body,
        category: i.category,
        place_name: i.place_name ?? i.title,
        address: i.address ?? null,
        tags: i.tags,
        status: 'draft',
        research: {
          google_maps_url: i.google_maps_url ?? null,
          price_label: i.price_label ?? null,
          ctas: i.ctas,
          sidebar_ctas: [],
          needs_info: i.needs_info,
          sources: i.sources,
          drafted_by: ctx.agentId,
        },
      })
      .select('id')
      .single()
    if (error) return { ok: false, summary: `Could not create draft: ${error.message}` }
    return { ok: true, summary: `Draft created: ${i.title}`, data: { id: data.id, status: 'draft' }, link: { href: '/admin/drafts', label: 'Review in Drafts' } }
  },
})

const cards = z.object({
  title: z.string(),
  description: z.string().optional(),
  buttonLabel: z.string(),
  buttonUrl: z.string().url(),
  isAffiliate: z.boolean().default(false),
  note: z.string().optional().describe('For example "needs signup" or "unverified"'),
})

const addCtasToDraft = tool({
  name: 'add_ctas_to_draft',
  kind: 'draft',
  description: 'Attach drafted sidebar CTA cards to a pending place draft (replaces a card with the same title). Cards are applied when Carlos approves the draft.',
  schema: z.object({ draft_id: z.string(), cards: z.array(cards).min(1).max(6) }),
  async run({ draft_id, cards }) {
    const db = await createAdminClient()
    const { data: draft } = await db.from('place_drafts').select('id,title,status,research').eq('id', draft_id).maybeSingle()
    if (!draft) return { ok: false, summary: 'Draft not found' }
    if (draft.status !== 'draft') return { ok: false, summary: `Draft is ${draft.status}, not editable` }
    const research = (draft.research ?? {}) as Record<string, unknown>
    const existing = Array.isArray(research.sidebar_ctas) ? (research.sidebar_ctas as { title: string }[]) : []
    const merged = [...existing.filter((c) => !cards.some((n) => n.title === c.title)), ...cards]
    const { error } = await db.from('place_drafts').update({ research: { ...research, sidebar_ctas: merged } }).eq('id', draft_id)
    if (error) return { ok: false, summary: error.message }
    return { ok: true, summary: `${cards.length} CTA card(s) added to "${draft.title}"`, link: { href: '/admin/drafts', label: 'Review in Drafts' } }
  },
})

const createHighlightDraft = tool({
  name: 'create_highlight_draft',
  kind: 'draft',
  description: 'Create an UNPUBLISHED highlight (product, service or activity) for Carlos to review and publish in Admin > Highlights.',
  schema: z.object({
    title: z.string().min(2),
    type: z.enum(['product', 'service', 'activity']),
    summary: z.string().optional(),
    body: z.string().optional(),
    price_label: z.string().optional(),
    cta_label: z.string().optional(),
    cta_url: z.string().url().optional(),
    is_affiliate: z.boolean().default(false),
    week_start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  }),
  async run(i) {
    const db = await createAdminClient()
    const slug = `${generateSlug(i.title)}-${Date.now().toString(36).slice(-4)}`
    const { data, error } = await db
      .from('highlights')
      .insert({ ...i, slug, is_published: false })
      .select('id')
      .single()
    if (error) return { ok: false, summary: `Could not create highlight: ${error.message}` }
    return { ok: true, summary: `Highlight draft created: ${i.title}`, data: { id: data.id, published: false }, link: { href: `/admin/highlights/${data.id}/edit`, label: 'Open highlight' } }
  },
})

const saveAgentNote = tool({
  name: 'save_agent_note',
  kind: 'draft',
  description: 'Save or update a markdown note (backlog, decision, builder prompts) by title. Replaces writing files; notes are visible in Admin > Agents > Notes.',
  schema: z.object({ title: z.string().min(2), body: z.string().min(1) }),
  async run({ title, body }, ctx) {
    const db = await createAdminClient()
    const { error } = await db.from('agent_notes').upsert({ title, body, author_agent: ctx.agentId, updated_at: new Date().toISOString() }, { onConflict: 'title' })
    if (error) return { ok: false, summary: error.message }
    return { ok: true, summary: `Note saved: ${title}`, link: { href: '/admin/agents/notes', label: 'Open notes' } }
  },
})

// ---------- UI tool (presentation only; never writes) ----------

const excerpt = (s?: string | null) => (s ? s.replace(/\s+/g, ' ').slice(0, 220) : null)

async function resolvePreview(kind: 'draft' | 'place' | 'highlight', id: string): Promise<PreviewT | null> {
  const db = await createAdminClient()
  if (kind === 'draft') {
    const { data: d } = await db.from('place_drafts').select('id,title,subtitle,body,category,address,tags,status,research').eq('id', id).maybeSingle()
    if (!d) return null
    const r = (d.research ?? {}) as Record<string, unknown>
    return { kind, id, title: d.title, subtitle: d.subtitle, excerpt: excerpt(d.body), category: d.category, tags: d.tags ?? [], price_label: (r.price_label as string) ?? null, location: d.address, image_url: (r.image_url as string) ?? null, status: d.status, needs_info: Array.isArray(r.needs_info) ? (r.needs_info as string[]) : [], href: '/admin/drafts' }
  }
  if (kind === 'place') {
    const col = /^[0-9a-f-]{36}$/i.test(id) ? 'id' : 'slug'
    const { data: p } = await db.from('places').select('id,title,subtitle,body,category,location_label,tags,price_label,header_image_url').eq(col, id).maybeSingle()
    if (!p) return null
    return { kind, id: p.id, title: p.title, subtitle: p.subtitle, excerpt: excerpt(p.body), category: p.category, tags: p.tags ?? [], price_label: p.price_label, location: p.location_label, image_url: p.header_image_url, status: 'published', needs_info: [], href: `/admin/places/${p.id}/edit` }
  }
  const { data: h } = await db.from('highlights').select('id,title,type,summary,body,price_label,image_url,is_published').eq('id', id).maybeSingle()
  if (!h) return null
  return { kind, id: h.id, title: h.title, subtitle: h.summary, excerpt: excerpt(h.body), category: h.type, tags: [], price_label: h.price_label, location: null, image_url: h.image_url, status: h.is_published ? 'published' : 'draft', needs_info: [], href: `/admin/highlights/${h.id}/edit` }
}

const renderUi = tool({
  name: 'render_ui',
  kind: 'read',
  description:
    'Show Carlos rich cards in the chat instead of (or alongside) text. Blocks: post_preview (reference a draft, place or highlight by id; the server fills in title, thumbnail, tags), stat_row (key data points), callout (tone "attention" when he must act), thumbnail_grid, candidate_list (research picks with NEW/REPEAT/POSSIBLE badge). Any block may carry action buttons: prompt (sends a follow-up to you), handoff (switches to another agent with context pre-filled), approve_draft / reject_draft (only for draft ids that exist; Carlos confirms each click), link. Use sparingly: only when a card is clearer than text, and add buttons only when a decision or next step is needed. Images must be https URLs already used on the site or from the data you read. Never state facts in a card that you did not read from a tool.',
  schema: z.object({ blocks: z.array(UiBlockInput).min(1).max(8) }),
  async run({ blocks }) {
    const out: UiBlock[] = []
    for (const b of blocks) {
      if (b.type === 'post_preview') {
        const preview = await resolvePreview(b.ref.kind, b.ref.id)
        if (!preview) return { ok: false, summary: `${b.ref.kind} ${b.ref.id} not found. Look up the real id first.` }
        if (b.image_url) preview.image_url = b.image_url
        out.push({ type: 'post_preview', preview, actions: b.actions })
      } else out.push(b)
    }
    for (const b of out) {
      const all = b.type === 'candidate_list' ? b.items.flatMap((i) => i.actions ?? []) : 'actions' in b ? b.actions ?? [] : []
      for (const a of all) {
        if (a.type === 'handoff' && !getAgent(a.agent_id)) return { ok: false, summary: `Unknown agent_id "${a.agent_id}"` }
      }
    }
    return { ok: true, summary: `Showed ${out.length} card${out.length === 1 ? '' : 's'}`, data: { blocks: out }, blocks: out }
  },
})

export const CUSTOM_TOOLS: Record<string, CustomTool> = Object.fromEntries(
  [listContent, getPlace, searchArchive, listDrafts, listLinks, auditContent, checkUrl, fetchSitePage, listAgentNotes, createPlaceDraft, addCtasToDraft, createHighlightDraft, saveAgentNote, renderUi].map((t) => [t.name, t])
)

/** Tools every agent gets without listing them. */
export const ALWAYS_TOOLS = ['render_ui']

/** Anthropic-hosted tools, executed by the API. */
export const SERVER_TOOLS: Record<string, object> = {
  web_search: { type: 'web_search_20260318', name: 'web_search', max_uses: 8 },
  web_fetch: { type: 'web_fetch_20260318', name: 'web_fetch', max_uses: 6 },
}
