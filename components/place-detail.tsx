import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ExternalLink, MapPin } from 'lucide-react'
import { SidebarCTACard } from '@/components/sidebar-cta-card'
import { GoogleMapsCard } from '@/components/google-maps-card'
import { PlaceCard } from '@/components/place-card'
import { ScrollRow } from '@/components/scroll-row'
import type { Place } from '@/lib/types'
import { categoryLabels } from '@/lib/types'

interface PlaceDetailProps {
  place: Place
  related?: Place[]
}

export function PlaceDetail({ place, related = [] }: PlaceDetailProps) {
  const hasSidebarCTAs = place.sidebar_ctas && place.sidebar_ctas.length > 0
  const hasGoogleMap = place.google_map_config?.enabled
  const hasSidebar = hasSidebarCTAs || hasGoogleMap
  const pills = [place.location_label, place.price_label, ...(place.tags ?? [])].filter(Boolean) as string[]

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-6 md:px-14 md:pt-8">
      <Link
        href={`/${place.category}`}
        className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {categoryLabels[place.category]}
      </Link>

      {place.header_image_url && (
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-card)] bg-sand md:aspect-[21/9] md:rounded-[36px]">
          <Image src={place.header_image_url} alt={place.title} fill priority className="object-cover" sizes="100vw" />
        </div>
      )}

      <div className="mt-8 flex flex-col gap-10 md:mt-12 lg:flex-row lg:gap-14">
        <article className={hasSidebar ? 'lg:w-2/3' : 'w-full max-w-3xl'}>
          <div className="flex flex-wrap gap-2">
            <span className="pill border border-sand">{categoryLabels[place.category]}</span>
            {pills.map((p) => (
              <span key={p} className="pill-dark">{p}</span>
            ))}
          </div>

          <h1 className="heading-display mt-5 text-[44px] md:text-[64px] lg:text-[84px]">{place.title}</h1>
          {place.subtitle && (
            <p className="mt-5 text-xl leading-relaxed text-muted-foreground text-balance md:text-2xl">{place.subtitle}</p>
          )}
          {place.body && (
            <p className="mt-8 max-w-prose whitespace-pre-wrap text-lg leading-[1.75]">{place.body}</p>
          )}

          <div className="mt-10 flex flex-wrap gap-3">
            {place.google_maps_url && (
              <a
                href={place.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-ink-strong px-6 text-sm font-semibold text-white hover:bg-black"
              >
                <MapPin className="h-4 w-4" />
                View on Google Maps
              </a>
            )}
            {place.ctas?.map((cta, i) => (
              <a
                key={i}
                href={cta.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-ink-strong px-6 text-sm font-semibold hover:bg-sand"
              >
                <ExternalLink className="h-4 w-4" />
                {cta.label}
              </a>
            ))}
          </div>
        </article>

        {hasSidebar && (
          <aside className="lg:w-1/3">
            <div className="flex flex-col gap-4 lg:sticky lg:top-24">
              {hasGoogleMap && place.google_map_config && (
                <GoogleMapsCard config={place.google_map_config} title={place.title} />
              )}
              {hasSidebarCTAs && place.sidebar_ctas.map((cta, i) => <SidebarCTACard key={i} {...cta} />)}
            </div>
          </aside>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-16 md:mt-24">
          <h2 className="heading-display mb-8 text-[32px] md:text-[48px]">More to try</h2>
          <ScrollRow>
            {related.map((p) => <PlaceCard key={p.id} place={p} />)}
          </ScrollRow>
        </section>
      )}
    </div>
  )
}
