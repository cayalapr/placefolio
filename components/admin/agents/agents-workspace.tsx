'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUp, Check, ChevronRight, Globe, Loader2, Plus, Search, Square, Trash2, Wrench, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toDisplay, type DisplayItem, type ToolItem } from '@/lib/agents/display'
import type { AgentStreamEvent, AgentSummary } from '@/lib/agents/types'
import { Markdown } from './markdown'
import { UiBlocks } from './ui-blocks'

interface Thread { id: string; title: string; updated_at: string }

const WRITE_TOOLS = new Set(['create_place_draft', 'add_ctas_to_draft', 'create_highlight_draft', 'save_agent_note'])
const toolLabel: Record<string, string> = {
  web_search: 'Web search', web_fetch: 'Read page', list_content: 'List content', get_place: 'Get place',
  search_archive: 'Search archive', list_drafts: 'List drafts', list_links: 'List links', audit_content: 'Audit content',
  check_url: 'Check link', fetch_site_page: 'Fetch site page', list_agent_notes: 'List notes',
  create_place_draft: 'Create place draft', add_ctas_to_draft: 'Add CTA cards', create_highlight_draft: 'Create highlight draft', save_agent_note: 'Save note', render_ui: 'Show cards', code_execution: 'Code execution',
}

const STARTERS: Record<string, string[]> = {
  researcher: ['Find 8 new food and drinks spots in Augusta this month.', 'What new products or activities are trending in the Southeast this week?'],
  curator: ['Which past places should I resurface this month?', 'Which weeks and types are missing from Highlights?'],
  'place-drafter': ['Draft a place entry from my notes: '],
  'affiliate-matcher': ['Find booking or affiliate options for my latest pending draft.'],
  'link-checker': ['Run a full content health check and verify every link.'],
  designer: ['Review the home page at mobile width against the design language.'],
  'product-owner': ['Rank the backlog and write builder prompts for the top 3 items.'],
}

export function AgentsWorkspace({ agents, apiKeyConfigured }: { agents: AgentSummary[]; apiKeyConfigured: boolean }) {
  const [agentId, setAgentId] = useState(agents[0].id)
  const [threads, setThreads] = useState<Thread[]>([])
  const [threadId, setThreadId] = useState<string | null>(null)
  const [items, setItems] = useState<DisplayItem[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const agent = agents.find((a) => a.id === agentId)!

  const loadThreads = useCallback(async (id: string) => {
    const r = await fetch(`/api/admin/agents/threads?agentId=${id}`)
    if (r.ok) setThreads((await r.json()).threads)
  }, [])

  useEffect(() => { loadThreads(agentId) }, [agentId, loadThreads])
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [items])

  function selectAgent(id: string, prefill = '') {
    abortRef.current?.abort()
    setAgentId(id); setThreadId(null); setItems([]); setError(null); setInput(prefill); setBusy(false)
  }

  async function openThread(id: string) {
    abortRef.current?.abort(); setBusy(false); setError(null)
    const r = await fetch(`/api/admin/agents/threads/${id}`)
    if (!r.ok) return
    const t = await r.json()
    setThreadId(id); setItems(toDisplay(t.messages))
  }

  async function deleteThread(id: string) {
    if (!confirm('Delete this conversation?')) return
    await fetch(`/api/admin/agents/threads/${id}`, { method: 'DELETE' })
    if (id === threadId) { setThreadId(null); setItems([]) }
    loadThreads(agentId)
  }

  function apply(ev: AgentStreamEvent) {
    if (ev.t === 'thread') setThreadId(ev.id)
    else if (ev.t === 'text') setItems((prev) => {
      const last = prev[prev.length - 1]
      if (last?.kind === 'text') return [...prev.slice(0, -1), { kind: 'text', text: last.text + ev.delta }]
      return [...prev, { kind: 'text', text: ev.delta }]
    })
    else if (ev.t === 'tool_start') setItems((p) => [...p, { kind: 'tool', id: ev.id, name: ev.name, server: ev.server, status: ev.server ? 'ok' : 'running' }])
    else if (ev.t === 'tool_input') setItems((p) => p.map((i) => (i.kind === 'tool' && i.id === ev.id ? { ...i, input: ev.input } : i)))
    else if (ev.t === 'tool_result') setItems((p) => p.map((i) => (i.kind === 'tool' && i.id === ev.id ? { ...i, status: ev.ok ? 'ok' : 'error', summary: ev.summary, link: ev.link, blocks: ev.blocks } : i)))
    else if (ev.t === 'notice') setError(ev.message)
    else if (ev.t === 'error') setError(ev.message)
  }

  async function send(text = input) {
    const message = text.trim()
    if (!message || busy) return
    setInput(''); setError(null); setBusy(true)
    setItems((p) => [...p, { kind: 'user', text: message }])
    const ctrl = new AbortController(); abortRef.current = ctrl
    let currentThread = threadId
    try {
      const res = await fetch('/api/admin/agents/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
        body: JSON.stringify({ agentId, threadId: threadId ?? undefined, message }),
      })
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({}))).error ?? `Request failed (${res.status})`)
      const reader = res.body.getReader(); const dec = new TextDecoder(); let buf = ''
      for (;;) {
        const { done, value } = await reader.read(); if (done) break
        buf += dec.decode(value, { stream: true })
        let nl: number
        while ((nl = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1)
          if (!line) continue
          const ev = JSON.parse(line) as AgentStreamEvent
          if (ev.t === 'thread') currentThread = ev.id
          apply(ev)
        }
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setBusy(false)
      if (currentThread) {
        // Re-render from the saved thread so live and saved views are identical
        const r = await fetch(`/api/admin/agents/threads/${currentThread}`)
        if (r.ok) setItems(toDisplay((await r.json()).messages))
      }
      loadThreads(agentId)
    }
  }

  const grouped = groupItems(items)
  const lastTextIdx = grouped.map((i) => i.kind).lastIndexOf('text')

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      {/* Roster */}
      <aside className="space-y-6">
        <div className="space-y-1.5">
          {agents.map((a) => (
            <button key={a.id} onClick={() => selectAgent(a.id)}
              className={cn('w-full rounded-2xl border p-3 text-left transition-colors', a.id === agentId ? 'border-ink-strong bg-card shadow-soft' : 'border-border hover:bg-muted/40')}>
              <div className="flex items-center gap-2">
                <span className="font-medium">{a.name}</span>
                {a.tools.some((t) => WRITE_TOOLS.has(t)) && <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-semibold">Drafts</span>}
                {a.tools.some((t) => t.startsWith('web_')) && <Globe className="h-3.5 w-3.5 text-muted-foreground" aria-label="Uses the web" />}
              </div>
              <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{a.description}</p>
            </button>
          ))}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-medium">{agent.name} conversations</h2>
            <button onClick={() => selectAgent(agentId)} className="inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-medium hover:bg-muted/50"><Plus className="h-3 w-3" />New</button>
          </div>
          <ul className="space-y-1">
            {threads.length === 0 && <li className="text-xs text-muted-foreground">No conversations yet.</li>}
            {threads.map((t) => (
              <li key={t.id} className={cn('group flex items-center rounded-lg', t.id === threadId && 'bg-muted')}>
                <button onClick={() => openThread(t.id)} className="min-w-0 flex-1 truncate px-3 py-2 text-left text-sm">{t.title}</button>
                <button onClick={() => deleteThread(t.id)} aria-label="Delete conversation" className="mr-1 rounded p-1.5 text-muted-foreground opacity-0 hover:text-destructive group-hover:opacity-100 focus:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
              </li>
            ))}
          </ul>
          <Link href="/admin/agents/notes" className="mt-4 inline-block text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground">Agent notes</Link>
        </div>
      </aside>

      {/* Chat */}
      <section className="flex min-h-[70vh] flex-col rounded-3xl border border-border bg-card">
        <header className="border-b border-border px-5 py-4">
          <h1 className="text-lg font-semibold">{agent.name}</h1>
          <p className="text-sm text-muted-foreground">{agent.description}</p>
          <p className="mt-2 text-xs text-muted-foreground">Tools: {agent.tools.map((t) => toolLabel[t] ?? t).join(', ')}. Nothing is published automatically; drafts wait for your approval.</p>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {!apiKeyConfigured && <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">Set the placefolio_agents environment variable on the server to enable agents.</p>}
          {items.length === 0 && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Try one of these:</p>
              {STARTERS[agentId]?.map((s) => (
                <button key={s} onClick={() => (s.endsWith(': ') ? setInput(s) : send(s))} className="block w-full rounded-xl border border-border px-4 py-3 text-left text-sm hover:bg-muted/40">{s}</button>
              ))}
            </div>
          )}
          {grouped.map((it, i, all) => it.kind === 'steps' ? (
            <StepsGroup key={`steps-${it.tools[0].id}`} tools={it.tools} live={busy && i === all.length - 1} />
          ) : it.kind === 'user' ? (
            <div key={i} className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-ink-strong px-4 py-2.5 text-[15px] text-white">{it.text}</div>
          ) : it.kind === 'text' ? (
            <div key={i} className="max-w-[95%]">
              <Markdown>{it.text}</Markdown>
              {i === lastTextIdx && !busy && (
                <div className="mt-3">
                  <select aria-label="Hand off to another agent" defaultValue="" onChange={(e) => e.target.value && selectAgent(e.target.value, `Context from ${agent.name}:\n\n${it.text}\n\nTask: `)}
                    className="h-9 rounded-full border border-border bg-background px-3 text-xs">
                    <option value="">Hand off to...</option>
                    {agents.filter((a) => a.id !== agentId).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                </div>
              )}
            </div>
          ) : it.name === 'render_ui' && it.blocks?.length ? (
            <UiBlocks key={it.id} blocks={it.blocks} handlers={{
              agents: agents.map((a) => ({ id: a.id, name: a.name })),
              onPrompt: (m) => send(m),
              onHandoff: (id, m) => selectAgent(id, `Context from ${agent.name}:\n\n${m}\n\nTask: `),
            }} />
          ) : <ToolChip key={it.id} tool={it} />)}
          {busy && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Working...</div>}
          {error && <p className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
          <div ref={endRef} />
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send() }} className="border-t border-border p-3">
          <div className="flex items-end gap-2 rounded-2xl border border-border bg-background p-2">
            <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={2} placeholder={`Message ${agent.name}`}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              className="max-h-48 min-h-[44px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] outline-none" />
            {busy ? (
              <button type="button" onClick={() => abortRef.current?.abort()} aria-label="Stop" className="flex h-11 w-11 items-center justify-center rounded-full border"><Square className="h-4 w-4" /></button>
            ) : (
              <button type="submit" disabled={!input.trim() || !apiKeyConfigured} aria-label="Send" className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-strong text-white disabled:opacity-40"><ArrowUp className="h-5 w-5" /></button>
            )}
          </div>
        </form>
      </section>
    </div>
  )
}

type GroupedItem = DisplayItem | { kind: 'steps'; tools: ToolItem[] }

/** Consecutive tool calls become one 'steps' group. render_ui cards stay visible on their own. */
function groupItems(items: DisplayItem[]): GroupedItem[] {
  const out: GroupedItem[] = []
  for (const it of items) {
    if (it.kind !== 'tool' || (it.name === 'render_ui' && it.blocks?.length)) { out.push(it); continue }
    const last = out[out.length - 1]
    if (last?.kind === 'steps') last.tools.push(it)
    else out.push({ kind: 'steps', tools: [it] })
  }
  return out
}

/** Steps show live while the agent is working, then fold into one collapsed line once the answer is out. */
function StepsGroup({ tools, live }: { tools: ToolItem[]; live: boolean }) {
  const running = tools.some((t) => t.status === 'running')
  const failed = tools.filter((t) => t.status === 'error').length
  if (live || running) {
    return <div className="max-w-[95%] space-y-1.5">{tools.map((t) => <ToolChip key={t.id} tool={t} />)}</div>
  }
  const names = [...new Set(tools.map((t) => toolLabel[t.name] ?? t.name))]
  return (
    <details className="group max-w-[95%] text-sm text-muted-foreground">
      <summary className="flex cursor-pointer list-none items-center gap-2 py-1 hover:text-foreground">
        <ChevronRight className="h-3.5 w-3.5 transition-transform group-open:rotate-90" />
        <span>{tools.length} step{tools.length === 1 ? '' : 's'}{failed ? `, ${failed} failed` : ''}</span>
        <span className="truncate text-xs">{names.slice(0, 3).join(', ')}{names.length > 3 ? '…' : ''}</span>
      </summary>
      <div className="mt-1.5 space-y-1.5">{tools.map((t) => <ToolChip key={t.id} tool={t} />)}</div>
    </details>
  )
}

function ToolChip({ tool }: { tool: ToolItem }) {
  const write = WRITE_TOOLS.has(tool.name)
  const Icon = tool.status === 'running' ? Loader2 : tool.status === 'error' ? X : write ? Check : tool.name.startsWith('web_') ? Globe : tool.name.includes('search') ? Search : Wrench
  const query = tool.input && typeof tool.input === 'object' ? (tool.input as Record<string, unknown>).query ?? (tool.input as Record<string, unknown>).url ?? (tool.input as Record<string, unknown>).title : undefined
  return (
    <details className={cn('group max-w-[95%] rounded-xl border text-sm', write ? 'border-brand/40 bg-brand/5' : 'border-border bg-muted/30')}>
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2">
        <ChevronRight className="h-3.5 w-3.5 transition-transform group-open:rotate-90" />
        <Icon className={cn('h-3.5 w-3.5', tool.status === 'running' && 'animate-spin', tool.status === 'error' && 'text-destructive')} />
        <span className="font-medium">{toolLabel[tool.name] ?? tool.name}</span>
        {query ? <span className="truncate text-muted-foreground">{String(query)}</span> : null}
        {tool.summary && <span className="ml-auto truncate text-xs text-muted-foreground">{tool.summary}</span>}
      </summary>
      <div className="space-y-2 border-t border-border px-3 py-2">
        {tool.input !== undefined && <pre className="max-h-48 overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">{JSON.stringify(tool.input, null, 2)}</pre>}
        {tool.link && <Link href={tool.link.href} className="inline-flex h-9 items-center rounded-full bg-ink-strong px-4 text-xs font-semibold text-white">{tool.link.label}</Link>}
      </div>
    </details>
  )
}
