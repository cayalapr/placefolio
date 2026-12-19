import Link from 'next/link'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SectionHeaderProps {
  label: string
  title: string
  description?: string
  seeAllHref?: string
  as?: 'h1' | 'h2'
  children?: ReactNode
  className?: string
}

export function SectionHeader({ label, title, description, seeAllHref, as: Tag = 'h2', children, className }: SectionHeaderProps) {
  return (
    <div className={cn('mb-8 flex flex-wrap items-end justify-between gap-6 md:mb-12', className)}>
      <div className="max-w-3xl">
        <span className="pill border border-sand">
          <span className="h-2 w-2 rounded-full bg-brand" aria-hidden />
          {label}
        </span>
        <Tag className="heading-display mt-4 text-[38px] md:text-[56px] lg:text-[72px]">{title}</Tag>
        {description && <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">{description}</p>}
        {children}
      </div>
      {seeAllHref && (
        <Link
          href={seeAllHref}
          className="inline-flex h-11 items-center rounded-full border border-beige px-6 text-sm font-semibold hover:bg-sand"
        >
          See all
        </Link>
      )}
    </div>
  )
}
