import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { requireAdmin } from '@/lib/admin-session'

function serviceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set')
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/** Service-role client for admin reads and writes. Throws unless the request has a valid admin session. */
export async function createAdminClient() {
  await requireAdmin()
  return serviceClient()
}

/** Service-role client with no session check. Server-internal use only (e.g. logging). */
export function createServiceClient() {
  return serviceClient()
}
