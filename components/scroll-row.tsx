import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** CSS scroll-snap row: native swipe on mobile, no client JS. */
export function ScrollRow({ children, className }: { children: ReactNode[]; className?: string }) {
  return (
    <div className={cn('scroll-row -mx-5 px-5 md:-mx-14 md:px-14', className)}>
      {children.map((child, i) => (
        <div key={i} className="w-[250px] sm:w-[300px] lg:w-[340px]">
          {child}
        </div>
      ))}
    </div>
  )
}
