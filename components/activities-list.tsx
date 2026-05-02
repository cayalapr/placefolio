'use client'

import Link from 'next/link'
import { format, isPast } from 'date-fns'
import { Calendar, MapPin, Star, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Activity } from '@/lib/types'

interface ActivitiesListProps {
  activities: Activity[]
}

export function ActivitiesList({ activities }: ActivitiesListProps) {
  const upcomingActivities = activities.filter(a => !isPast(new Date(a.date)))
  const pastActivities = activities.filter(a => isPast(new Date(a.date)))

  if (activities.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-muted/50 p-8 text-center">
        <p className="text-muted-foreground">No activities scheduled yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-12">
      {/* Featured Activities */}
      {upcomingActivities.some(a => a.is_featured) && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-500" />
            Featured Events
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingActivities
              .filter(a => a.is_featured)
              .map(activity => (
                <ActivityCard key={activity.id} activity={activity} featured />
              ))}
          </div>
        </div>
      )}

      {/* Upcoming Activities */}
      {upcomingActivities.filter(a => !a.is_featured).length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Upcoming Events</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcomingActivities
              .filter(a => !a.is_featured)
              .map(activity => (
                <ActivityCard key={activity.id} activity={activity} />
              ))}
          </div>
        </div>
      )}

      {/* Past Activities */}
      {pastActivities.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-muted-foreground">Past Events</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pastActivities.map(activity => (
              <ActivityCard key={activity.id} activity={activity} isPast />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function ActivityCard({ activity, featured, isPast }: { activity: Activity; featured?: boolean; isPast?: boolean }) {
  return (
    <div className={`rounded-lg border border-border overflow-hidden transition-all hover:shadow-lg ${
      isPast ? 'bg-muted/30' : 'bg-card'
    }`}>
      {activity.image_url && (
        <div className="relative h-48 w-full overflow-hidden bg-muted">
          <img
            src={activity.image_url}
            alt={activity.title}
            className="h-full w-full object-cover"
          />
          {isPast && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="text-white font-semibold">Past Event</span>
            </div>
          )}
        </div>
      )}
      
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-lg line-clamp-2">{activity.title}</h3>
          {activity.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
              {activity.description}
            </p>
          )}
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-foreground">
            <Calendar className="h-4 w-4 flex-shrink-0" />
            {format(new Date(activity.date), 'MMM d, yyyy')}
            <span className="text-muted-foreground">
              {format(new Date(activity.date), 'h:mm a')}
            </span>
          </div>

          {activity.location && (
            <div className="flex items-center gap-2 text-foreground">
              <MapPin className="h-4 w-4 flex-shrink-0" />
              {activity.location}
            </div>
          )}
        </div>

        {activity.registration_url && !isPast && (
          <Button
            asChild
            className="w-full"
            size="sm"
          >
            <a href={activity.registration_url} target="_blank" rel="noopener noreferrer">
              Register Now
              <ExternalLink className="ml-2 h-3 w-3" />
            </a>
          </Button>
        )}
      </div>
    </div>
  )
}
