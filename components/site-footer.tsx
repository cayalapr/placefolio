'use client'

import { usePathname } from 'next/navigation'

export function SiteFooter() {
  const pathname = usePathname()

  // Hide footer on admin pages
  if (pathname.startsWith('/admin')) {
    return null
  }

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col items-center gap-2">
          <span className="font-serif text-lg font-bold text-foreground">Placefolio</span>
          <p className="text-center text-sm text-muted-foreground">
            A personal collection of favorite places
          </p>
        </div>
      </div>
    </footer>
  )
}
