import { requireAdmin } from '@/lib/admin-session'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET(request: Request) {
  try {
    await requireAdmin()
  } catch {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const agentId = new URL(request.url).searchParams.get('agentId')
  const db = await createAdminClient()
  let q = db.from('agent_threads').select('id,agent_id,title,updated_at').order('updated_at', { ascending: false }).limit(30)
  if (agentId) q = q.eq('agent_id', agentId)
  const { data } = await q
  return Response.json({ threads: data ?? [] })
}
