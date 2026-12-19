'use server'

import { createAdminClient } from '@/lib/supabase/admin'

export async function getLogs(limit = 100) {
  try {
    const supabase = await createAdminClient()
    
    // Check if table exists by attempting a query
    const { data, error } = await supabase
      .from('system_logs')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .limit(limit)

    // If table doesn't exist, return empty array silently
    if (error?.code === '42P01' || error?.message?.includes('does not exist')) {
      console.warn('[Logger] system_logs table does not exist yet')
      return []
    }

    if (error) {
      console.error('[Logger] Failed to fetch logs:', error)
      return []
    }

    return data || []
  } catch (err) {
    console.error('[Logger] Error in getLogs:', err)
    return []
  }
}

export async function clearLogs() {
  try {
    const supabase = await createAdminClient()
    
    const { error } = await supabase
      .from('system_logs')
      .delete()
      .neq('id', '') // Delete all rows

    if (error) {
      console.error('[Logger] Failed to clear logs:', error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (err) {
    console.error('[Logger] Error in clearLogs:', err)
    return { success: false, error: String(err) }
  }
}
