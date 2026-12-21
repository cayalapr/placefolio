import type { UiBlock } from './ui'
/** Turns stored Anthropic messages into UI items. Shared by saved threads and the live stream. */
export interface ToolItem {
  kind: 'tool'
  id: string
  name: string
  server: boolean
  input?: unknown
  status: 'running' | 'ok' | 'error'
  summary?: string
  link?: { href: string; label: string }
  blocks?: UiBlock[]
}
export type DisplayItem = { kind: 'user'; text: string } | { kind: 'text'; text: string } | ToolItem

type Block = { type: string; [k: string]: unknown }
type StoredMessage = { role: 'user' | 'assistant'; content: string | Block[] }

function parseResult(content: unknown): { ok: boolean; summary: string; link?: { href: string; label: string }; blocks?: UiBlock[] } {
  try {
    const j = JSON.parse(typeof content === 'string' ? content : JSON.stringify(content))
    return { ok: j.ok !== false, summary: String(j.summary ?? ''), link: j.link, blocks: Array.isArray(j.data?.blocks) ? j.data.blocks : undefined }
  } catch {
    return { ok: true, summary: '' }
  }
}

export function toDisplay(messages: StoredMessage[]): DisplayItem[] {
  const items: DisplayItem[] = []
  const toolById = new Map<string, ToolItem>()
  for (const m of messages) {
    if (m.role === 'user') {
      if (typeof m.content === 'string') items.push({ kind: 'user', text: m.content })
      else
        for (const b of m.content) {
          if (b.type === 'text') items.push({ kind: 'user', text: String(b.text) })
          if (b.type === 'tool_result') {
            const t = toolById.get(String(b.tool_use_id))
            if (t) {
              const r = parseResult(b.content)
              t.status = b.is_error || !r.ok ? 'error' : 'ok'
              t.summary = r.summary
              t.link = r.link
              t.blocks = r.blocks
            }
          }
        }
      continue
    }
    const blocks = typeof m.content === 'string' ? [{ type: 'text', text: m.content } as Block] : m.content
    for (const b of blocks) {
      if (b.type === 'text' && String(b.text).trim()) items.push({ kind: 'text', text: String(b.text) })
      else if (b.type === 'tool_use' || b.type === 'server_tool_use') {
        const t: ToolItem = { kind: 'tool', id: String(b.id), name: String(b.name), server: b.type === 'server_tool_use', input: b.input, status: b.type === 'server_tool_use' ? 'ok' : 'running' }
        toolById.set(t.id, t)
        items.push(t)
      } else if (b.type === 'web_search_tool_result' || b.type === 'web_fetch_tool_result') {
        const t = toolById.get(String(b.tool_use_id))
        if (t) {
          const c = b.content
          if (Array.isArray(c)) t.summary = `${c.length} results`
          else if (c && typeof c === 'object' && 'error_code' in c) { t.status = 'error'; t.summary = String((c as { error_code: string }).error_code) }
          else t.summary = 'fetched'
        }
      }
    }
  }
  return items
}
