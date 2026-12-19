import { AGENT_DEFINITIONS } from '@/lib/agents/definitions'
import type { AgentDefinition, AgentSummary } from '@/lib/agents/types'

export function getAgent(id: string): AgentDefinition | undefined {
  return AGENT_DEFINITIONS.find((a) => a.id === id)
}

export function listAgentSummaries(): AgentSummary[] {
  return AGENT_DEFINITIONS.map(({ id, name, description, model, tools }) => ({ id, name, description, model, tools }))
}
