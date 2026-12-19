import Image from 'next/image'
import Link from 'next/link'
import { format, parseISO } from 'date-fns'
import { HighlightCard } from '@/components/highlight-card'
import { SectionHeader } from '@/components/section-header'
import { getPublishedHighlights } from '@/lib/data'
import { highlightTypeLabels, type Highlight, type HighlightType } from '@/lib/types'
import { cn } from '@/lib/utils'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Highlights | Placefolio',
  description: 'Weekly picks: products, services and activities I like.',
}

export default async function HighlightsPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams
  const activeType = (type && type in highlightTypeLabels ? type : undefined) as HighlightType | undefined
  const all = await getPublishedHighlights()
  const items = activeType ? all.filter((h) => h.type === activeType) : all

  const currentWeek = items[0]?.week_start
  const current = items.filter((h) => h.week_start === currentWeek)
  const [lead, ...others] = current
  const archive = new Map<string, Highlight[]>()
  for (const h of items.filter((h) => h.week_start !== currentWeek)) {
    archive.set(h.week_start, [...(archive.get(h.week_start) ?? []), h])
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 md:px-14 md:py-16">
      <SectionHeader
        as="h1"
        label={currentWeek ? `Week of ${format(parseISO(currentWeek), 'MMM d')}` : 'Weekly'}
        title="Highlights"
        description="Products, services and activities I like this week. Some links are affiliate links."
      />

      <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Filter by type">
        {[undefined, ...(Object.keys(highlightTypeLabels) as HighlightType[])].map((t) => (
          <Link
            key={t ?? 'all'}
            href={t ? `/highlights?type=${t}` : '/highlights'}
            className={cn(
              'inline-flex h-11 items-center rounded-full border px-5 text-sm font-semibold',
              activeType === t ? 'border-ink-strong bg-ink-strong text-white' : 'border-beige hover:bg-sand'
            )}
          >
            {t ? highlightTypeLabels[t] : 'All'}
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="rounded-[var(--radius-card)] bg-surface-alt p-10 text-center text-muted-foreground">
          No highlights yet. Check back soon!
        </p>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-3">
            {lead && (
              <Link
                href={`/highlights/${lead.slug}`}
                className="group rounded-[36px] bg-card p-4 shadow-soft lg:col-span-2 lg:row-span-2"
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-[24px] bg-sand">
                  {lead.image_url && (
                    <Image src={lead.image_url} alt={lead.title} fill priority className="object-cover" sizes="(max-width:1024px) 100vw, 66vw" />
                  )}
                </div>
                <div className="p-3 pt-6 md:p-6">
                  <h2 className="text-3xl font-bold tracking-[-0.03em] md:text-[44px] md:leading-[1.05]">{lead.title}</h2>
                  {lead.summary && <p className="mt-3 text-lg text-muted-foreground">{lead.summary}</p>}
                  <div className="mt-6 flex items-center gap-4">
                    {lead.price_label && <span className="font-semibold">{lead.price_label}</span>}
                    {lead.is_affiliate && <span className="text-xs font-semibold text-brand">Affiliate</span>}
                    <span className="ml-auto inline-flex h-11 items-center rounded-full bg-ink-strong px-6 text-sm font-semibold text-white">
                      Get it
                    </span>
                  </div>
                </div>
              </Link>
            )}
            {others.slice(0, 2).map((h) => <HighlightCard key={h.id} highlight={h} />)}
          </div>
          {others.length > 2 && (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {others.slice(2).map((h) => <HighlightCard key={h.id} highlight={h} />)}
            </div>
          )}

          {[...archive.entries()].map(([week, list]) => (
            <section key={week} className="mt-16">
              <h2 className="mb-6 text-2xl font-bold tracking-[-0.03em]">Week of {format(parseISO(week), 'MMM d, yyyy')}</h2>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {list.map((h) => <HighlightCard key={h.id} highlight={h} />)}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  )
}
