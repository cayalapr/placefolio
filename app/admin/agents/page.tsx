import { AdminLayout } from '@/components/admin/admin-layout'
import { AgentsWorkspace } from '@/components/admin/agents/agents-workspace'
import { getAgentsApiKey } from '@/lib/agents/api-key'
import { listAgentSummaries } from '@/lib/agents/registry'

export const metadata = { title: 'Agents | Admin' }
export const dynamic = 'force-dynamic'

export default function AgentsPage() {
  return (
    <AdminLayout>
      <AgentsWorkspace agents={listAgentSummaries()} apiKeyConfigured={!!getAgentsApiKey()} />
    </AdminLayout>
  )
}
