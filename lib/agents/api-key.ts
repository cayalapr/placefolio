/** API key for the admin agents. Reads `placefolio_agents`, falling back to the standard ANTHROPIC_API_KEY. */
export function getAgentsApiKey(): string | undefined {
  return process.env.placefolio_agents || process.env.PLACEFOLIO_AGENTS || process.env.ANTHROPIC_API_KEY || undefined
}
