import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ExternalLink, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SidebarCTACard } from '@/components/sidebar-cta-card'
import { GoogleMapsCard } from '@/components/google-maps-card'
import type { Place } from '@/lib/types'
import { categoryLabels } from '@/lib/types'

interface PlaceDetailProps {
  place: Place
}

export function PlaceDetail({ place }: PlaceDetailProps) {
  const hasSidebarCTAs = place.sidebar_ctas && place.sidebar_ctas.length > 0
  const hasGoogleMap = place.google_map_config?.enabled
  const hasSidebar = hasSidebarCTAs || hasGoogleMap

  return (
    <>
      {/* Hero Image */}
      {place.header_image_url && (
        <div className="relative h-[40vh] min-h-[300px] max-h-[500px] w-full overflow-hidden bg-muted">
          <Image
            src={place.header_image_url || "/placeholder.svg"}
            alt={place.title}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
        </div>
      )}

      <div className="mx-auto max-w-6xl px-6 py-12">
        {/* Back Link */}
        <Link
          href={`/${place.category}`}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {categoryLabels[place.category]}
        </Link>

        <div className={`flex flex-col ${hasSidebar ? 'lg:flex-row lg:gap-12' : ''}`}>
          {/* Main Content */}
          <article className={hasSidebar ? 'lg:w-2/3' : 'w-full'}>
            {/* Category Badge */}
            <div className="mb-4">
              <span className="inline-flex items-center bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
                {categoryLabels[place.category]}
              </span>
            </div>

            {/* Title */}
            <h1 className="font-serif text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              {place.title}
            </h1>

            {/* Subtitle */}
            {place.subtitle && (
              <p className="mt-4 text-xl text-muted-foreground text-balance leading-relaxed">
                {place.subtitle}
              </p>
            )}

            {/* Body */}
            {place.body && (
              <div className="mt-8 max-w-none">
                <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                  {place.body}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="mt-10 flex flex-wrap gap-3">
              {place.google_maps_url && (
                <Button asChild variant="outline">
                  <a
                    href={place.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MapPin className="mr-2 h-4 w-4" />
                    View on Google Maps
                  </a>
                </Button>
              )}
              {place.ctas?.map((cta, index) => (
                <Button key={index} asChild variant="outline">
                  <a
                    href={cta.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    {cta.label}
                  </a>
                </Button>
              ))}
            </div>
          </article>

          {/* Sidebar */}
          {hasSidebar && (
            <aside className="mt-10 lg:mt-0 lg:w-1/3">
              <div className="sticky top-24 flex flex-col gap-4">
                {hasGoogleMap && place.google_map_config && (
                  <GoogleMapsCard config={place.google_map_config} title={place.title} />
                )}
                {hasSidebarCTAs && place.sidebar_ctas.map((cta, index) => (
                  <SidebarCTACard key={index} {...cta} />
                ))}
              </div>
            </aside>
          )}
        </div>
      </div>
    </>
  )
}
