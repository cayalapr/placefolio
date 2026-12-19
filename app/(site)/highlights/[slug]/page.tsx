import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { HighlightCard } from '@/components/highlight-card'
import { getHighlightBySlug, getPublishedHighlights } from '@/lib/data'
import { highlightTypeLabels } from '@/lib/types'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const h = await getHighlightBySlug(slug)
  return h ? { title: `${h.title} | Placefolio`, description: h.summary ?? undefined } : { title: 'Not Found' }
}

export default async function HighlightPage({ params }: PageProps) {
  const { slug } = await params
  const highlight = await getHighlightBySlug(slug)
  if (!highlight) notFound()

  const related = (await getPublishedHighlights())
    .filter((h) => h.id !== highlight.id && h.type === highlight.type)
    .slice(0, 4)

  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-6 md:px-14 md:pt-8">
      <Link href="/highlights" className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to Highlights
      </Link>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="relative aspect-square overflow-hidden rounded-[var(--radius-card)] bg-sand lg:rounded-[36px]">
          {highlight.image_url && (
            <Image src={highlight.image_url} alt={highlight.title} fill priority className="object-cover" sizes="(max-width:1024px) 100vw, 50vw" />
          )}
        </div>
        <article>
          <div className="flex flex-wrap items-center gap-2">
            <span className="pill border border-sand">{highlightTypeLabels[highlight.type]}</span>
            {highlight.price_label && <span className="pill-dark">{highlight.price_label}</span>}
            {highlight.is_affiliate && <span className="text-xs font-semibold text-brand">Affiliate</span>}
          </div>
          <h1 className="heading-display mt-5 text-[40px] md:text-[64px]">{highlight.title}</h1>
          {highlight.summary && <p className="mt-5 text-xl leading-relaxed text-muted-foreground">{highlight.summary}</p>}
          {highlight.body && (
            <>
              <h2 className="mt-8 text-lg font-semibold">Why I recommend it</h2>
              <p className="mt-2 max-w-prose whitespace-pre-wrap text-lg leading-[1.75]">{highlight.body}</p>
            </>
          )}
          {highlight.cta_url && (
            <>
              <a
                href={highlight.cta_url}
                target="_blank"
                rel={highlight.is_affiliate ? 'sponsored noopener' : 'noopener noreferrer'}
                className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-ink-strong px-7 text-sm font-semibold text-white hover:bg-black"
              >
                {highlight.cta_label || 'Get it'}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
              {highlight.is_affiliate && (
                <p className="mt-3 text-sm text-muted-foreground">
                  Affiliate link: if you buy or book through it, I may earn a small commission at no extra cost to you.
                </p>
              )}
            </>
          )}
        </article>
      </div>

      {related.length > 0 && (
        <section className="mt-16 md:mt-24">
          <h2 className="heading-display mb-8 text-[32px] md:text-[48px]">More highlights</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((h) => <HighlightCard key={h.id} highlight={h} />)}
          </div>
        </section>
      )}
    </div>
  )
}
