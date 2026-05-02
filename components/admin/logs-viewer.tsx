'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Trash2, Copy, Check } from 'lucide-react'
import type { LogLevel, LogCategory } from '@/lib/logger'

interface LogEntry {
  id: string
  level: LogLevel
  category: LogCategory
  message: string
  details: Record<string, any> | null
  created_at: string
}

interface LogsViewerProps {
  initialLogs: LogEntry[]
  onClear?: () => Promise<void>
}

const levelColors: Record<LogLevel, string> = {
  error: 'bg-red-50 border-red-200 text-red-900',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-900',
  info: 'bg-blue-50 border-blue-200 text-blue-900',
}

const levelBadgeColors: Record<LogLevel, string> = {
  error: 'bg-red-100 text-red-800',
  warning: 'bg-yellow-100 text-yellow-800',
  info: 'bg-blue-100 text-blue-800',
}

export function LogsViewer({ initialLogs, onClear }: LogsViewerProps) {
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [isClearing, setIsClearing] = useState(false)

  const handleCopy = (logId: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(logId)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleClear = async () => {
    if (!window.confirm('Are you sure you want to clear all logs? This cannot be undone.')) {
      return
    }
    
    setIsClearing(true)
    try {
      if (onClear) {
        await onClear()
      }
      setLogs([])
    } finally {
      setIsClearing(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const formatJson = (obj: Record<string, any> | null) => {
    if (!obj) return null
    return JSON.stringify(obj, null, 2)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-serif text-lg font-semibold">System Logs</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Total: <span className="font-medium">{logs.length}</span> log entries
          </p>
        </div>
        <Button
          variant="destructive"
          size="sm"
          onClick={handleClear}
          disabled={logs.length === 0 || isClearing}
        >
          <Trash2 className="h-4 w-4 mr-2" />
          {isClearing ? 'Clearing...' : 'Clear All'}
        </Button>
      </div>

      {logs.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            No logs yet. System events will appear here as they occur.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {logs.map((log) => (
            <Card
              key={log.id}
              className={`border cursor-pointer transition-colors ${levelColors[log.level]}`}
              onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
            >
              <CardContent className="pt-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 text-xs font-semibold rounded ${levelBadgeColors[log.level]}`}>
                        {log.level.toUpperCase()}
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">
                        {log.category}
                      </span>
                      <span className="text-xs text-muted-foreground ml-auto whitespace-nowrap">
                        {formatDate(log.created_at)}
                      </span>
                    </div>
                    <p className="font-medium text-sm break-words">{log.message}</p>
                    
                    {expandedId === log.id && log.details && (
                      <div className="mt-3 pt-3 border-t border-current border-opacity-20">
                        <pre className="bg-black/5 p-2 rounded text-xs overflow-x-auto max-h-48 overflow-y-auto">
                          {formatJson(log.details)}
                        </pre>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-2"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleCopy(log.id, formatJson(log.details) || '')
                          }}
                        >
                          {copiedId === log.id ? (
                            <>
                              <Check className="h-3 w-3 mr-1" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3 mr-1" />
                              Copy Details
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
