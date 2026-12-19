import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ContentCardProps {
  href: string
  imageUrl: string | null
  title: string
  description?: string | null
  /** Pill shown top-left on the image */
  topLeft?: ReactNode
  /** Dark translucent pills shown bottom-left on the image */
  bottomLeft?: ReactNode
  /** Row rendered under the description (price, affiliate label, buttons) */
  footer?: ReactNode
  /** "overlay": 4:3 image, text below. "boxed": white card with padding and square image. */
  variant?: 'overlay' | 'boxed'
  external?: boolean
  className?: string
}

export function ContentCard({
  href,
  imageUrl,
  title,
  description,
  topLeft,
  bottomLeft,
  footer,
  variant = 'overlay',
  external,
  className,
}: ContentCardProps) {
  const boxed = variant === 'boxed'
  const image = (
    <div
      className={cn(
        'relative overflow-hidden bg-sand',
        boxed ? 'aspect-square rounded-[20px]' : 'aspect-[4/3] rounded-[var(--radius-card)]'
      )}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 85vw, (max-width: 1024px) 50vw, 33vw"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No image</div>
      )}
      {topLeft && <div className="absolute left-3 top-3">{topLeft}</div>}
      {bottomLeft && <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">{bottomLeft}</div>}
    </div>
  )

  return (
    <article className={cn('group', boxed && 'rounded-[var(--radius-card)] bg-card p-3', className)}>
      <Link
        href={href}
        className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        {...(external ? { target: '_blank', rel: 'noopener' } : {})}
      >
        {image}
        <div className={cn(boxed ? 'px-2 pb-1 pt-4' : 'px-1 pt-4')}>
          <h3 className="text-[22px] font-semibold leading-snug tracking-[-0.02em] line-clamp-2 text-balance">
            {title}
          </h3>
          {description && (
            <p className="mt-1 line-clamp-1 text-[15px] text-muted-foreground">{description}</p>
          )}
        </div>
      </Link>
      {footer && <div className={cn(boxed ? 'px-2 pb-2 pt-3' : 'px-1 pt-3')}>{footer}</div>}
    </article>
  )
}
