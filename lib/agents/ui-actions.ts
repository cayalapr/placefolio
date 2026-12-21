'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { approvePlaceDraft, rejectPlaceDraft } from '@/app/admin/actions'

/** Approve or reject a pending place draft from an agent chat button. Only acts on drafts still pending. */
export async function decideDraftFromChat(id: string, decision: 'approve' | 'reject'): Promise<{ ok: boolean; message: string }> {
  try {
    const db = await createAdminClient()
    const { data } = await db.from('place_drafts').select('id,title,status').eq('id', id).maybeSingle()
    if (!data) return { ok: false, message: 'Draft not found' }
    if (data.status !== 'draft') return { ok: false, message: `Already ${data.status}` }
    const res = decision === 'approve' ? await approvePlaceDraft(id) : await rejectPlaceDraft(id)
    if ('error' in res && res.error) return { ok: false, message: res.error }
    return { ok: true, message: decision === 'approve' ? `Approved and published "${data.title}"` : `Rejected "${data.title}"` }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Action failed' }
  }
}
