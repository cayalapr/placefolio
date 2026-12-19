import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import type { SidebarCTA } from '@/lib/types'
import { cn } from '@/lib/utils'

export function SidebarCTACard({ title, description, buttonLabel, buttonUrl, imageUrl, isAffiliate, outline }: SidebarCTA) {
  return (
    <div className="rounded-[var(--radius-card)] bg-card p-3 shadow-soft">
      {imageUrl && (
        <div className="relative aspect-video w-full overflow-hidden rounded-[20px] bg-sand">
          <Image src={imageUrl} alt={title} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 33vw" />
        </div>
      )}
      <div className="px-2 pb-2 pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-semibold tracking-[-0.02em]">{title}</h3>
          {isAffiliate && <span className="shrink-0 pt-1 text-xs font-semibold text-brand">Affiliate</span>}
        </div>
        {description && <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{description}</p>}
        <a
          href={buttonUrl}
          target="_blank"
          rel={isAffiliate ? 'sponsored noopener' : 'noopener noreferrer'}
          className={cn(
            'mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold',
            outline ? 'border border-ink-strong hover:bg-sand' : 'bg-ink-strong text-white hover:bg-black'
          )}
        >
          {buttonLabel}
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
        {isAffiliate && (
          <p className="mt-2 text-xs text-muted-foreground">Affiliate link: I may earn a commission.</p>
        )}
      </div>
    </div>
  )
}
