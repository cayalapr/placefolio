import Link from 'next/link'
import { AdminLayout } from '@/components/admin/admin-layout'
import { Markdown } from '@/components/admin/agents/markdown'
import { createAdminClient } from '@/lib/supabase/admin'

export const metadata = { title: 'Agent notes | Admin' }
export const dynamic = 'force-dynamic'

export default async function AgentNotesPage() {
  const db = await createAdminClient()
  const { data: notes } = await db.from('agent_notes').select('id,title,body,author_agent,updated_at').order('updated_at', { ascending: false })
  return (
    <AdminLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Link href="/admin/agents" className="text-sm text-muted-foreground hover:text-foreground">Back to Agents</Link>
          <h1 className="mt-2 text-2xl font-medium tracking-tight">Agent notes</h1>
          <p className="text-muted-foreground">Backlog items, decisions and builder prompts saved by the Product Owner.</p>
        </div>
        {(notes ?? []).length === 0 && <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">No notes yet.</p>}
        {(notes ?? []).map((n) => (
          <article key={n.id} className="rounded-2xl border border-border p-5">
            <h2 className="font-semibold">{n.title}</h2>
            <p className="mb-3 text-xs text-muted-foreground">{n.author_agent} · {new Date(n.updated_at).toLocaleString()}</p>
            <Markdown>{n.body}</Markdown>
          </article>
        ))}
      </div>
    </AdminLayout>
  )
}
