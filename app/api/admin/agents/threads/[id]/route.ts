import { requireAdmin } from '@/lib/admin-session'
import { createAdminClient } from '@/lib/supabase/admin'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_req: Request, { params }: Ctx) {
  try {
    await requireAdmin()
  } catch {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  const db = await createAdminClient()
  const { data } = await db.from('agent_threads').select('id,agent_id,title,messages').eq('id', id).maybeSingle()
  if (!data) return Response.json({ error: 'Not found' }, { status: 404 })
  return Response.json(data)
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    await requireAdmin()
  } catch {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  const db = await createAdminClient()
  await db.from('agent_threads').delete().eq('id', id)
  return Response.json({ success: true })
}
