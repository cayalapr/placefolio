import Image from 'next/image'
import { format, isPast } from 'date-fns'
import { Calendar, MapPin, Star, ExternalLink } from 'lucide-react'
import type { Activity } from '@/lib/types'

interface ActivitiesListProps {
  activities: Activity[]
}

export function ActivitiesList({ activities }: ActivitiesListProps) {
  const upcomingActivities = activities.filter(a => !isPast(new Date(a.date)))
  const pastActivities = activities.filter(a => isPast(new Date(a.date)))

  if (activities.length === 0) {
    return (
      <div className="rounded-[var(--radius-card)] bg-surface-alt p-10 text-center">
        <p className="text-muted-foreground">No activities scheduled yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-12">
      {/* Featured Activities */}
      {upcomingActivities.some(a => a.is_featured) && (
        <div className="space-y-4">
          <h2 className="text-2xl font-bold tracking-[-0.03em] flex items-center gap-2">
            <Star className="h-5 w-5 text-brand" />
            Featured Events
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
          <h2 className="text-2xl font-bold tracking-[-0.03em]">Upcoming Events</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
          <h2 className="text-xl font-bold tracking-[-0.03em] text-muted-foreground">Past Events</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pastActivities.map(activity => (
              <ActivityCard key={activity.id} activity={activity} isPast />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function ActivityCard({ activity, isPast }: { activity: Activity; featured?: boolean; isPast?: boolean }) {
  const date = new Date(activity.date)
  return (
    <article className={`rounded-[var(--radius-card)] bg-card p-3 ${isPast ? 'opacity-70' : 'shadow-soft'}`}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-sand">
        {activity.image_url && (
          <Image src={activity.image_url} alt={activity.title} fill className="object-cover" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
        )}
        <span className="pill absolute left-3 top-3">{isPast ? 'Past event' : format(date, 'MMM d')}</span>
      </div>
      <div className="space-y-3 px-2 pb-2 pt-4">
        <div>
          <h3 className="line-clamp-2 text-[22px] font-semibold leading-snug tracking-[-0.02em]">{activity.title}</h3>
          {activity.description && <p className="mt-1 line-clamp-2 text-[15px] text-muted-foreground">{activity.description}</p>}
        </div>
        <div className="space-y-1.5 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0" />
            {format(date, 'MMM d, yyyy')}
            <span className="text-muted-foreground">{format(date, 'h:mm a')}</span>
          </div>
          {activity.location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0" />
              {activity.location}
            </div>
          )}
        </div>
        {activity.registration_url && !isPast && (
          <a
            href={activity.registration_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink-strong text-sm font-semibold text-white hover:bg-black"
          >
            Register Now
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </article>
  )
}
