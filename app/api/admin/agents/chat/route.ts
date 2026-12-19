import { z } from 'zod/v4'
import { requireAdmin } from '@/lib/admin-session'
import { createAdminClient } from '@/lib/supabase/admin'
import { getAgent } from '@/lib/agents/registry'
import { getAgentsApiKey } from '@/lib/agents/api-key'
import { runAgentTurn } from '@/lib/agents/runner'
import type { AgentStreamEvent } from '@/lib/agents/types'

export const runtime = 'nodejs'
export const maxDuration = 300

const Body = z.object({
  agentId: z.string(),
  threadId: z.string().uuid().optional(),
  message: z.string().min(1).max(20000),
})

export async function POST(request: Request) {
  try {
    await requireAdmin()
  } catch {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  if (!getAgentsApiKey()) {
    return Response.json({ error: 'The placefolio_agents API key is not set on the server.' }, { status: 500 })
  }

  const parsed = Body.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'Invalid request' }, { status: 400 })
  const { agentId, threadId, message } = parsed.data
  const agent = getAgent(agentId)
  if (!agent) return Response.json({ error: 'Unknown agent' }, { status: 404 })

  const db = await createAdminClient()
  let history: unknown[] = []
  let id = threadId
  if (id) {
    const { data } = await db.from('agent_threads').select('messages,agent_id').eq('id', id).maybeSingle()
    if (!data || data.agent_id !== agentId) return Response.json({ error: 'Thread not found' }, { status: 404 })
    history = data.messages as unknown[]
  }

  const origin = new URL(request.url).origin
  const encoder = new TextEncoder()
  const result: { messages: never[] | null } = { messages: null }

  const stream = new ReadableStream({
    async start(controller) {
      const send = (e: AgentStreamEvent) => controller.enqueue(encoder.encode(JSON.stringify(e) + '\n'))
      try {
        if (!id) {
          const { data, error } = await db
            .from('agent_threads')
            .insert({ agent_id: agentId, title: message.replace(/\s+/g, ' ').slice(0, 70), messages: [] })
            .select('id')
            .single()
          if (error) throw new Error(error.message)
          id = data.id as string
        }
        send({ t: 'thread', id })

        const messages = [...history, { role: 'user', content: message }] as never[]
        for await (const ev of runAgentTurn({
          agent,
          messages,
          ctx: { origin, agentId },
          signal: request.signal,
          result,
        })) {
          send(ev)
        }
        if (result.messages) {
          await db.from('agent_threads').update({ messages: result.messages, updated_at: new Date().toISOString() }).eq('id', id)
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Agent run failed'
        send({ t: 'error', message: msg })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' } })
}
