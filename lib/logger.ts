'use server'

import { createClient } from '@/lib/supabase/server'

export type LogLevel = 'error' | 'warning' | 'info'
export type LogCategory =
  | 'place_update' | 'place_create' | 'place_delete'
  | 'activity_create' | 'activity_update' | 'activity_delete'
  | 'draft_approve' | 'draft_reject'
  | 'auth' | 'image_upload' | 'system'

interface LogEntry {
  level: LogLevel
  category: LogCategory
  message: string
  details?: Record<string, any>
}

export async function addLog(entry: LogEntry) {
  try {
    const supabase = await createClient()
    
    const { error } = await supabase
      .from('system_logs')
      .insert({
        level: entry.level,
        category: entry.category,
        message: entry.message,
        details: entry.details || null,
        created_at: new Date().toISOString(),
      })

    if (error) {
      console.error('[Logger] Failed to insert log:', error)
    }
  } catch (err) {
    console.error('[Logger] Error in addLog:', err)
  }
}

export async function getLogs(limit = 100) {
  try {
    const supabase = await createClient()
    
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
    const supabase = await createClient()
    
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
