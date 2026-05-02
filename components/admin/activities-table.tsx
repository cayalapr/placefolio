'use client'

import Link from 'next/link'
import { format } from 'date-fns'
import { Edit, Trash2, Calendar, MapPin, Star } from 'lucide-react'
import { deleteActivity } from '@/app/admin/actions'
import { Button } from '@/components/ui/button'
import type { Activity } from '@/lib/types'

interface ActivitiesTableProps {
  activities: Activity[]
  onDelete?: () => void
}

export function ActivitiesTable({ activities, onDelete }: ActivitiesTableProps) {
  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return

    const result = await deleteActivity(id)
    if (result.error) {
      alert(`Error: ${result.error}`)
    } else {
      onDelete?.()
    }
  }

  if (activities.length === 0) {
    return (
      <div className="rounded-lg border border-border p-8 text-center">
        <p className="text-muted-foreground">No activities found. Create one to get started.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
              Title
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
              Date
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
              Location
            </th>
            <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
              Featured
            </th>
            <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {activities.map((activity) => (
            <tr key={activity.id} className="border-b border-border hover:bg-muted/50 transition-colors">
              <td className="px-4 py-3">
                <div>
                  <p className="font-medium text-foreground">{activity.title}</p>
                  {activity.description && (
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {activity.description}
                    </p>
                  )}
                </div>
              </td>
              <td className="px-4 py-3 text-sm">
                <div className="flex items-center gap-2 text-foreground">
                  <Calendar className="h-4 w-4" />
                  {format(new Date(activity.date), 'MMM d, yyyy HH:mm')}
                </div>
              </td>
              <td className="px-4 py-3 text-sm">
                {activity.location ? (
                  <div className="flex items-center gap-2 text-foreground">
                    <MapPin className="h-4 w-4" />
                    {activity.location}
                  </div>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </td>
              <td className="px-4 py-3 text-sm">
                {activity.is_featured ? (
                  <div className="flex items-center gap-2 text-amber-600">
                    <Star className="h-4 w-4 fill-current" />
                    Featured
                  </div>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <Link href={`/admin/activities/${activity.id}/edit`}>
                      <Edit className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => handleDelete(activity.id, activity.title)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
