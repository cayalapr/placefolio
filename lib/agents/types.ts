import type { UiBlock } from './ui'

export interface AgentDefinition {
  id: string
  slug: string
  name: string
  description: string
  model: string
  effort: 'low' | 'medium' | 'high'
  tools: string[]
  prompt: string
}

/** Public (client-safe) view of an agent: no system prompt. */
export type AgentSummary = Pick<AgentDefinition, 'id' | 'name' | 'description' | 'model' | 'tools'>

/** NDJSON events streamed from /api/admin/agents/chat */
export type AgentStreamEvent =
  | { t: 'thread'; id: string }
  | { t: 'text'; delta: string }
  | { t: 'tool_start'; id: string; name: string; server: boolean }
  | { t: 'tool_input'; id: string; input: unknown }
  | { t: 'tool_result'; id: string; ok: boolean; summary: string; link?: { href: string; label: string }; blocks?: UiBlock[] }
  | { t: 'notice'; message: string }
  | { t: 'done'; usage: { input: number; output: number } }
  | { t: 'error'; message: string }

export interface ToolOutput {
  ok: boolean
  summary: string
  data?: unknown
  link?: { href: string; label: string }
  /** UI blocks to render in chat (render_ui only) */
  blocks?: UiBlock[]
}
