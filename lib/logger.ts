import { createServiceClient } from '@/lib/supabase/admin'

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
    const supabase = createServiceClient()
    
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

