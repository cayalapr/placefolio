import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod/v4'
import { getAgentsApiKey } from '@/lib/agents/api-key'
import { ALWAYS_TOOLS, CUSTOM_TOOLS, SERVER_TOOLS, type ToolContext } from '@/lib/agents/tools'
import type { AgentDefinition, AgentStreamEvent, ToolOutput } from '@/lib/agents/types'

type Msg = Anthropic.Beta.BetaMessageParam

const MAX_ITERATIONS = 14
const MAX_RESULT_CHARS = 40000

const RUNTIME_PREAMBLE = `You are running inside the Placefolio admin, chatting with Carlos. Today is {{date}}.

How you work here:
- Use your tools to read real site data instead of guessing. If a tool returns nothing, say so.
- Nothing you do publishes anything. Draft tools only create unpublished drafts or notes that Carlos reviews and approves.
- Use render_ui for visual answers: previews of drafts/places (thumbnail, tags), key numbers, and a callout with buttons when Carlos must decide something. Buttons can approve or reject a pending draft, hand off to another agent, or send you a follow-up. Don't repeat in text what a card already shows.
- Be concise. Lead with the answer, then the table or list. Use GitHub-flavored markdown; tables are welcome.
- Never invent facts, prices, hours, links or affiliate programs. Mark unknowns as "needs info".

`

function inputSchema(schema: z.ZodType): Anthropic.Beta.BetaTool.InputSchema {
  const { $schema: _drop, ...rest } = z.toJSONSchema(schema, { io: 'input' }) as Record<string, unknown>
  return rest as unknown as Anthropic.Beta.BetaTool.InputSchema
}

function buildTools(agent: AgentDefinition): Anthropic.Beta.BetaToolUnion[] {
  const tools: Anthropic.Beta.BetaToolUnion[] = []
  for (const name of [...agent.tools, ...ALWAYS_TOOLS]) {
    if (SERVER_TOOLS[name]) {
      tools.push(SERVER_TOOLS[name] as Anthropic.Beta.BetaToolUnion)
      continue
    }
    const t = CUSTOM_TOOLS[name]
    if (!t) continue
    tools.push({
      name: t.name,
      description: t.description,
      input_schema: inputSchema(t.schema),
      eager_input_streaming: true,
    })
  }
  return tools
}

async function runCustomTool(name: string, rawInput: unknown, agent: AgentDefinition, ctx: ToolContext): Promise<ToolOutput> {
  const tool = CUSTOM_TOOLS[name]
  if (!tool || (!agent.tools.includes(name) && !ALWAYS_TOOLS.includes(name))) return { ok: false, summary: `Unknown tool ${name}` }
  const parsed = tool.schema.safeParse(rawInput)
  if (!parsed.success) return { ok: false, summary: `Invalid input: ${z.prettifyError(parsed.error)}` }
  try {
    return await tool.run(parsed.data, ctx)
  } catch (e) {
    return { ok: false, summary: e instanceof Error ? e.message : String(e) }
  }
}

function serialize(out: ToolOutput): string {
  const text = JSON.stringify({ ok: out.ok, summary: out.summary, data: out.data, link: out.link })
  return text.length > MAX_RESULT_CHARS ? text.slice(0, MAX_RESULT_CHARS) + '..."truncated"}' : text
}

/**
 * Runs one user turn: streams model output, executes custom tools, loops until the model stops.
 * Yields UI events. Returns the full updated message list through `result.messages` for persistence.
 */
export async function* runAgentTurn(opts: {
  agent: AgentDefinition
  messages: Msg[]
  ctx: ToolContext
  signal?: AbortSignal
  result: { messages: Msg[] | null }
}): AsyncGenerator<AgentStreamEvent> {
  const { agent, ctx, signal } = opts
  const client = new Anthropic({ apiKey: getAgentsApiKey() })
  const messages = [...opts.messages]
  const tools = buildTools(agent)
  const system = RUNTIME_PREAMBLE.replace('{{date}}', new Date().toISOString().slice(0, 10)) + agent.prompt
  const usage = { input: 0, output: 0 }
  const useFallback = agent.model === 'claude-sonnet-5-5'

  for (let i = 0; i < MAX_ITERATIONS; i++) {
    const stream = client.beta.messages.stream(
      {
        model: agent.model,
        max_tokens: 32000,
        system,
        tools,
        messages,
        cache_control: { type: 'ephemeral' },
        output_config: { effort: agent.effort },
        ...(useFallback ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {}),
      } as Anthropic.Beta.MessageCreateParamsNonStreaming,
      { signal }
    )

    for await (const ev of stream) {
      if (ev.type === 'content_block_start') {
        const b = ev.content_block
        if (b.type === 'tool_use') yield { t: 'tool_start', id: b.id, name: b.name, server: false }
        else if (b.type === 'server_tool_use') yield { t: 'tool_start', id: b.id, name: b.name, server: true }
      } else if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') {
        yield { t: 'text', delta: ev.delta.text }
      }
    }

    const msg = await stream.finalMessage()
    usage.input += msg.usage.input_tokens + (msg.usage.cache_read_input_tokens ?? 0)
    usage.output += msg.usage.output_tokens
    messages.push({ role: 'assistant', content: msg.content as Anthropic.Beta.BetaContentBlockParam[] })

    for (const b of msg.content) {
      if (b.type === 'tool_use' || b.type === 'server_tool_use') yield { t: 'tool_input', id: b.id, input: b.input }
    }

    if (msg.stop_reason === 'pause_turn') continue

    if (msg.stop_reason === 'tool_use') {
      const calls = msg.content.filter((b): b is Anthropic.Beta.BetaToolUseBlock => b.type === 'tool_use')
      const outputs = await Promise.all(calls.map((c) => runCustomTool(c.name, c.input, agent, ctx)))
      const results: Anthropic.Beta.BetaToolResultBlockParam[] = []
      calls.forEach((c, idx) => {
        const out = outputs[idx]
        results.push({ type: 'tool_result', tool_use_id: c.id, content: serialize(out), is_error: !out.ok })
      })
      for (let k = 0; k < calls.length; k++) {
        yield { t: 'tool_result', id: calls[k].id, ok: outputs[k].ok, summary: outputs[k].summary, link: outputs[k].link, blocks: outputs[k].blocks }
      }
      messages.push({ role: 'user', content: results })
      continue
    }

    if (msg.stop_reason === 'refusal') yield { t: 'notice', message: 'The model declined this request.' }
    else if (msg.stop_reason === 'max_tokens') yield { t: 'notice', message: 'The reply hit the length limit. Ask it to continue.' }
    break
  }

  if (messages[messages.length - 1]?.role === 'user' && Array.isArray(messages[messages.length - 1].content)) {
    yield { t: 'notice', message: 'Stopped after too many tool steps. Ask it to continue.' }
    // The last message holds tool results with no assistant reply; add a closing assistant turn so the thread stays valid.
    messages.push({ role: 'assistant', content: [{ type: 'text', text: '(Stopped after the maximum number of tool steps.)' }] })
  }

  opts.result.messages = messages
  yield { t: 'done', usage }
}
