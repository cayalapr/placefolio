import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { FilterBar } from '@/components/filter-bar'
import { HighlightCard } from '@/components/highlight-card'
import { PlaceCard } from '@/components/place-card'
import { ScrollRow } from '@/components/scroll-row'
import { SectionHeader } from '@/components/section-header'
import { getHomepageSettings, getPlaces, getPublishedHighlights } from '@/lib/data'
import { uniqueLocations, uniqueTags } from '@/lib/places-filter'
import { categoryLabels, type PlaceCategory } from '@/lib/types'
import { cn } from '@/lib/utils'

const tiles: { label: string; href: string; className: string }[] = [
  { label: 'Places', href: '/places', className: 'bg-sand' },
  { label: 'Food', href: '/food', className: 'bg-beige' },
  { label: 'Drinks', href: '/drinks', className: 'bg-sage' },
  { label: 'Highlights', href: '/highlights', className: 'bg-ink-strong text-white' },
]

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>
}) {
  const { cat } = await searchParams
  const [settings, allPlaces, highlights] = await Promise.all([
    getHomepageSettings(),
    getPlaces(),
    getPublishedHighlights(),
  ])

  const featuredIds = settings?.featured_place_ids ?? []
  const featured = featuredIds.length
    ? featuredIds.map((id) => allPlaces.find((p) => p.id === id)).filter(Boolean) as typeof allPlaces
    : allPlaces.slice(0, 6)
  const activeCat = (cat && cat in categoryLabels ? cat : undefined) as PlaceCategory | undefined
  const picks = activeCat ? allPlaces.filter((p) => p.category === activeCat).slice(0, 6) : featured

  const featuredHighlightIds = settings?.featured_highlight_ids ?? []
  const weekHighlights = (
    featuredHighlightIds.length
      ? featuredHighlightIds.map((id) => highlights.find((h) => h.id === id)).filter(Boolean) as typeof highlights
      : highlights.filter((h) => h.week_start === highlights[0]?.week_start)
  ).slice(0, 6)

  const heroTitle = settings?.hero_title || 'My Places'
  const heroSubtitle =
    settings?.hero_subtitle || 'A personal collection of favorite restaurants, bars, and experiences from my travels.'
  const heroImage = settings?.hero_image_url
  const collage = allPlaces.filter((p) => p.header_image_url).slice(0, 3)

  return (
    <div>
      {/* Hero */}
      <section className="relative flex min-h-[640px] items-end bg-[#4B3D30] text-white md:min-h-[100svh]">
        {heroImage && (
          <>
            <Image src={heroImage} alt="" fill priority className="object-cover" sizes="100vw" />
            <div className="absolute inset-0 bg-ink-strong/45" />
          </>
        )}
        <div className="relative mx-auto w-full max-w-[1440px] px-5 pb-10 pt-32 md:px-14 md:pb-14">
          <h1 className="heading-display max-w-5xl text-[56px] md:text-[96px] lg:text-[112px]">{heroTitle}</h1>
          {heroSubtitle && <p className="mt-5 max-w-xl text-lg text-white/90 md:text-xl">{heroSubtitle}</p>}
          <FilterBar mode="hero" locations={uniqueLocations(allPlaces)} tags={uniqueTags(allPlaces)} className="mt-10 text-foreground" />
        </div>
      </section>

      {/* Intro band */}
      <section className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-14 md:px-14 md:py-28 lg:grid-cols-2">
        <div>
          <SectionHeader label="My picks" title="Places I'd send my own friends." className="mb-6 md:mb-8" />
          <Link
            href="/about"
            className="inline-flex h-12 items-center rounded-full bg-ink-strong px-7 text-sm font-semibold text-white hover:bg-black"
          >
            About me
          </Link>
        </div>
        {collage.length > 0 && (
          <div className="grid grid-cols-3 items-start gap-3 md:gap-5">
            {collage.map((p, i) => (
              <Link
                key={p.id}
                href={`/${p.category}/${p.slug}`}
                className={cn('relative block overflow-hidden rounded-[24px] bg-sand md:rounded-[28px]', ['aspect-[3/4]', 'aspect-[3/5] mt-10', 'aspect-[3/4] mt-4'][i])}
              >
                <Image src={p.header_image_url!} alt={p.title} fill className="object-cover" sizes="(max-width:1024px) 30vw, 200px" />
                <span className="pill absolute bottom-3 left-3 max-w-[85%] truncate">{p.title}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Weekly highlights */}
      {weekHighlights.length > 0 && (
        <section className="mx-5 rounded-[32px] bg-surface-alt py-12 md:mx-6 md:rounded-[48px] md:py-24">
          <div className="mx-auto max-w-[1440px] px-5 md:px-14">
            <SectionHeader label="This week" title="This Week's Highlights" seeAllHref="/highlights" />
            <ScrollRow>
              {weekHighlights.map((h) => (
                <HighlightCard key={h.id} highlight={h} />
              ))}
            </ScrollRow>
          </div>
        </section>
      )}

      {/* Pick the place */}
      <section className="mx-auto max-w-[1440px] px-5 py-14 md:px-14 md:py-28">
        <SectionHeader label="Popular" title="Pick the Place" seeAllHref="/places" />
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {[{ key: undefined, label: 'All' }, ...(Object.keys(categoryLabels) as PlaceCategory[]).map((k) => ({ key: k, label: categoryLabels[k] }))].map(
            ({ key, label }) => (
              <Link
                key={label}
                href={key ? `/?cat=${key}` : '/'}
                scroll={false}
                className={cn(
                  'inline-flex h-11 items-center rounded-full border px-5 text-sm font-semibold',
                  activeCat === key ? 'border-ink-strong bg-ink-strong text-white' : 'border-beige hover:bg-sand'
                )}
              >
                {label}
              </Link>
            )
          )}
        </div>
        {picks.length === 0 ? (
          <p className="rounded-[var(--radius-card)] bg-surface-alt p-10 text-center text-muted-foreground">
            No places added yet. Check back soon!
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {picks.map((p) => <PlaceCard key={p.id} place={p} />)}
          </div>
        )}
      </section>

      {/* Category tiles */}
      <section className="mx-auto grid max-w-[1440px] grid-cols-2 gap-4 px-5 pb-14 md:px-14 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={cn('flex h-[180px] items-end justify-between rounded-[var(--radius-card)] p-6 md:h-[220px]', t.className)}
          >
            <span className="text-2xl font-bold tracking-[-0.03em]">{t.label}</span>
            <ArrowUpRight className="h-6 w-6" aria-hidden />
          </Link>
        ))}
      </section>
    </div>
  )
}
