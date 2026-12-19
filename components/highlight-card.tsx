import { ArrowUpRight } from 'lucide-react'
import type { Highlight } from '@/lib/types'
import { highlightTypeLabels } from '@/lib/types'
import { ContentCard } from '@/components/content-card'

export function HighlightCard({ highlight, className }: { highlight: Highlight; className?: string }) {
  return (
    <ContentCard
      variant="boxed"
      className={className}
      href={`/highlights/${highlight.slug}`}
      imageUrl={highlight.image_url}
      title={highlight.title}
      description={highlight.summary}
      topLeft={<span className="pill">{highlightTypeLabels[highlight.type]}</span>}
      footer={
        <div className="flex items-center gap-3">
          {highlight.price_label && <span className="text-sm font-semibold">{highlight.price_label}</span>}
          {highlight.is_affiliate && (
            <span className="text-xs font-semibold text-brand">Affiliate</span>
          )}
          <span
            aria-hidden
            className="ml-auto flex h-10 w-10 items-center justify-center rounded-full bg-ink-strong text-white"
          >
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </div>
      }
    />
  )
}
