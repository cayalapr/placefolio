import { z } from 'zod/v4'

/** Client-safe schema for the UI blocks agents can render in chat via the render_ui tool. */

const httpsUrl = z.string().url().refine((u) => u.startsWith('https://'), 'must be https')
const href = z.string().refine((u) => u.startsWith('https://') || /^\/admin(\/|$)/.test(u), 'must be https or an /admin path')

export const UiAction = z.discriminatedUnion('type', [
  z.object({ type: z.literal('prompt'), label: z.string().max(40), message: z.string().max(2000).describe('Sent to this same agent when clicked') }),
  z.object({ type: z.literal('handoff'), label: z.string().max(40), agent_id: z.string().describe('e.g. place-drafter, affiliate-matcher, curator'), message: z.string().max(4000).describe('Context and task pre-filled for the next agent') }),
  z.object({ type: z.literal('approve_draft'), label: z.string().max(40).optional(), draft_id: z.string().uuid() }),
  z.object({ type: z.literal('reject_draft'), label: z.string().max(40).optional(), draft_id: z.string().uuid() }),
  z.object({ type: z.literal('link'), label: z.string().max(40), href }),
])
export type UiActionT = z.infer<typeof UiAction>

const actions = z.array(UiAction).max(4).optional()

export const Preview = z.object({
  kind: z.enum(['draft', 'place', 'highlight']),
  id: z.string(),
  title: z.string(),
  subtitle: z.string().nullish(),
  excerpt: z.string().nullish(),
  category: z.string().nullish(),
  tags: z.array(z.string()).default([]),
  price_label: z.string().nullish(),
  location: z.string().nullish(),
  image_url: z.string().nullish(),
  status: z.string().nullish(),
  needs_info: z.array(z.string()).default([]),
  href: z.string().nullish(),
})
export type PreviewT = z.infer<typeof Preview>

/** What the agent sends. post_preview only carries a reference; the server fills in the data. */
export const UiBlockInput = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('post_preview'),
    ref: z.object({ kind: z.enum(['draft', 'place', 'highlight']), id: z.string() }),
    image_url: httpsUrl.optional().describe('Only an image already used on the site. Overrides the stored one.'),
    actions,
  }),
  z.object({
    type: z.literal('stat_row'),
    stats: z.array(z.object({ label: z.string().max(40), value: z.string().max(40), hint: z.string().max(80).optional(), tone: z.enum(['neutral', 'good', 'attention']).default('neutral') })).min(1).max(6),
    actions,
  }),
  z.object({
    type: z.literal('callout'),
    tone: z.enum(['info', 'attention', 'warning', 'success']),
    title: z.string().max(100),
    text: z.string().max(400).optional(),
    actions,
  }),
  z.object({
    type: z.literal('thumbnail_grid'),
    items: z.array(z.object({ url: httpsUrl, caption: z.string().max(80).optional() })).min(1).max(12),
  }),
  z.object({
    type: z.literal('candidate_list'),
    items: z.array(z.object({
      name: z.string().max(100),
      subtitle: z.string().max(140).optional(),
      image_url: httpsUrl.optional(),
      badge: z.enum(['NEW', 'REPEAT', 'POSSIBLE']).optional(),
      detail: z.string().max(200).optional(),
      source_url: httpsUrl.optional(),
      actions,
    })).min(1).max(10),
  }),
])
export type UiBlockInputT = z.infer<typeof UiBlockInput>

/** What the UI renders: same as the input, but post_preview carries resolved data. */
export type UiBlock = Exclude<UiBlockInputT, { type: 'post_preview' }> | { type: 'post_preview'; preview: PreviewT; actions?: UiActionT[] }
