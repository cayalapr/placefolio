'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AlertTriangle, ArrowRightLeft, Check, ExternalLink, ImageOff, Info, Loader2, MessageSquare, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { decideDraftFromChat } from '@/lib/agents/ui-actions'
import type { PreviewT, UiActionT, UiBlock } from '@/lib/agents/ui'

export interface UiHandlers {
  agents: { id: string; name: string }[]
  onPrompt: (message: string) => void
  onHandoff: (agentId: string, message: string) => void
}

function Thumb({ src, className }: { src?: string | null; className?: string }) {
  const [bad, setBad] = useState(false)
  if (!src || bad) {
    return <div className={cn('flex items-center justify-center bg-muted text-muted-foreground', className)}><ImageOff className="h-5 w-5" aria-label="No image" /></div>
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBad(true)} className={cn('object-cover', className)} />
}

function ActionButton({ action, h }: { action: UiActionT; h: UiHandlers }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')
  const [msg, setMsg] = useState('')
  const base = 'inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-medium disabled:opacity-60'

  if (action.type === 'link') {
    const external = action.href.startsWith('https://')
    return external
      ? <a href={action.href} target="_blank" rel="noopener noreferrer" className={cn(base, 'border bg-background hover:bg-muted/50')}>{action.label}<ExternalLink className="h-3.5 w-3.5" /></a>
      : <Link href={action.href} className={cn(base, 'border bg-background hover:bg-muted/50')}>{action.label}</Link>
  }
  if (action.type === 'prompt') {
    return <button onClick={() => h.onPrompt(action.message)} className={cn(base, 'border bg-background hover:bg-muted/50')}><MessageSquare className="h-3.5 w-3.5" />{action.label}</button>
  }
  if (action.type === 'handoff') {
    const name = h.agents.find((a) => a.id === action.agent_id)?.name ?? action.agent_id
    return <button onClick={() => h.onHandoff(action.agent_id, action.message)} className={cn(base, 'border bg-background hover:bg-muted/50')}><ArrowRightLeft className="h-3.5 w-3.5" />{action.label || `Hand off to ${name}`}</button>
  }

  const approve = action.type === 'approve_draft'
  async function run() {
    if (action.type !== 'approve_draft' && action.type !== 'reject_draft') return
    const q = approve ? 'Approve this draft? It will be published to the site.' : 'Reject this draft?'
    if (!confirm(q)) return
    setState('busy')
    const r = await decideDraftFromChat(action.draft_id, approve ? 'approve' : 'reject')
    setMsg(r.message); setState(r.ok ? 'done' : 'error')
  }
  if (state === 'done' || state === 'error') {
    return <span className={cn('inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm', state === 'done' ? 'bg-emerald-50 text-emerald-800' : 'bg-destructive/10 text-destructive')}>{state === 'done' ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}{msg}</span>
  }
  return (
    <button onClick={run} disabled={state === 'busy'} className={cn(base, approve ? 'bg-ink-strong text-white' : 'border border-destructive/40 text-destructive hover:bg-destructive/5')}>
      {state === 'busy' && <Loader2 className="h-4 w-4 animate-spin" />}{action.label || (approve ? 'Approve' : 'Reject')}
    </button>
  )
}

function Actions({ actions, h }: { actions?: UiActionT[]; h: UiHandlers }) {
  if (!actions?.length) return null
  return <div className="flex flex-wrap gap-2 pt-1">{actions.map((a, i) => <ActionButton key={i} action={a} h={h} />)}</div>
}

function PostPreview({ p, actions, h }: { p: PreviewT; actions?: UiActionT[]; h: UiHandlers }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-background">
      <Thumb src={p.image_url} className="h-40 w-full" />
      <div className="space-y-2 p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {p.category && <span>{p.category}</span>}
          {p.status && <span className="rounded-full bg-sand px-2 py-0.5 normal-case tracking-normal">{p.kind} · {p.status}</span>}
        </div>
        <h4 className="text-lg font-semibold leading-snug">{p.title}</h4>
        {p.subtitle && <p className="text-sm text-muted-foreground">{p.subtitle}</p>}
        {p.excerpt && <p className="text-sm">{p.excerpt}…</p>}
        <div className="flex flex-wrap gap-1.5 text-xs">
          {p.location && <span className="rounded-full border px-2.5 py-1">{p.location}</span>}
          {p.price_label && <span className="rounded-full border px-2.5 py-1">{p.price_label}</span>}
          {p.tags.map((t) => <span key={t} className="rounded-full bg-muted px-2.5 py-1">{t}</span>)}
        </div>
        {p.needs_info.length > 0 && <p className="text-xs text-amber-800"><AlertTriangle className="mr-1 inline h-3.5 w-3.5" />Needs info: {p.needs_info.join(', ')}</p>}
        {p.href && <Link href={p.href} className="inline-block text-xs underline underline-offset-2 text-muted-foreground">Open in admin</Link>}
        <Actions actions={actions} h={h} />
      </div>
    </div>
  )
}

const tones = {
  info: 'border-sky-200 bg-sky-50 text-sky-900',
  attention: 'border-amber-300 bg-amber-50 text-amber-900',
  warning: 'border-red-200 bg-red-50 text-red-900',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
}

function Block({ b, h }: { b: UiBlock; h: UiHandlers }) {
  switch (b.type) {
    case 'post_preview':
      return <PostPreview p={b.preview} actions={b.actions} h={h} />
    case 'callout': {
      const Icon = b.tone === 'info' || b.tone === 'success' ? Info : AlertTriangle
      return (
        <div role={b.tone === 'info' ? 'note' : 'alert'} className={cn('space-y-2 rounded-2xl border p-4', tones[b.tone])}>
          <div className="flex items-start gap-2"><Icon className="mt-0.5 h-4 w-4 shrink-0" /><div><p className="font-semibold">{b.title}</p>{b.text && <p className="text-sm">{b.text}</p>}</div></div>
          <Actions actions={b.actions} h={h} />
        </div>
      )
    }
    case 'stat_row':
      return (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {b.stats.map((s, i) => (
              <div key={i} className={cn('rounded-xl border p-3', s.tone === 'attention' ? 'border-amber-300 bg-amber-50' : s.tone === 'good' ? 'border-emerald-200 bg-emerald-50' : 'border-border bg-background')}>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-xl font-semibold">{s.value}</p>
                {s.hint && <p className="text-xs text-muted-foreground">{s.hint}</p>}
              </div>
            ))}
          </div>
          <Actions actions={b.actions} h={h} />
        </div>
      )
    case 'thumbnail_grid':
      return (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {b.items.map((it, i) => (
            <figure key={i} className="space-y-1">
              <Thumb src={it.url} className="aspect-square w-full rounded-xl" />
              {it.caption && <figcaption className="truncate text-xs text-muted-foreground">{it.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )
    case 'candidate_list':
      return (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
          {b.items.map((it, i) => (
            <li key={i} className="flex gap-3 p-3">
              <Thumb src={it.image_url} className="h-16 w-16 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{it.name}</span>
                  {it.badge && <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold', it.badge === 'NEW' ? 'bg-emerald-100 text-emerald-800' : it.badge === 'REPEAT' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800')}>{it.badge}</span>}
                </div>
                {it.subtitle && <p className="text-sm text-muted-foreground">{it.subtitle}</p>}
                {it.detail && <p className="text-xs text-muted-foreground">{it.detail}</p>}
                {it.source_url && <a href={it.source_url} target="_blank" rel="noopener noreferrer" className="text-xs underline underline-offset-2">Source</a>}
                <Actions actions={it.actions} h={h} />
              </div>
            </li>
          ))}
        </ul>
      )
  }
}

export function UiBlocks({ blocks, handlers }: { blocks: UiBlock[]; handlers: UiHandlers }) {
  return <div className="w-full max-w-[95%] space-y-3">{blocks.map((b, i) => <Block key={i} b={b} h={handlers} />)}</div>
}
