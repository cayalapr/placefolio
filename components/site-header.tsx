'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, MapPin, Menu, Search, Sparkles, User, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { siteNav, tabNav, isActivePath } from '@/lib/nav'

const tabIcons = { home: Home, map: MapPin, sparkles: Sparkles, user: User }

export function SiteHeader() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  // Transparent over the home hero, solid everywhere else (and once scrolled)
  const overHero = pathname === '/' && !scrolled && !open

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  return (
    <>
      <header
        className={cn(
          'z-50 w-full transition-colors duration-300',
          pathname === '/' ? 'fixed top-0' : 'sticky top-0',
          overHero ? 'bg-transparent text-white' : 'bg-background/95 text-foreground shadow-[0_1px_0_var(--sand)] backdrop-blur'
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:h-[84px] md:px-14">
          <Link href="/" className="text-xl font-bold tracking-[-0.03em] md:text-2xl">
            Placefolio
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {siteNav.map((item) => {
              const active = isActivePath(pathname, item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold transition-colors',
                    active
                      ? 'bg-ink-strong text-white'
                      : overHero
                        ? 'text-white/90 hover:bg-white/15'
                        : 'text-muted-foreground hover:text-foreground'
                  )}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.name}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/places"
              aria-label="Search places"
              className={cn(
                'flex h-11 w-11 items-center justify-center rounded-full border transition-colors',
                overHero ? 'border-white/50 hover:bg-white/15' : 'border-beige hover:bg-sand'
              )}
            >
              <Search className="h-5 w-5" />
            </Link>
            <button
              type="button"
              className={cn(
                'flex h-11 w-11 items-center justify-center rounded-full border lg:hidden',
                overHero ? 'border-white/50' : 'border-beige'
              )}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <nav
            className="absolute inset-x-0 top-full rounded-b-[32px] bg-background px-5 pb-6 pt-2 text-foreground shadow-soft lg:hidden"
            aria-label="Mobile"
          >
            {siteNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex h-12 items-center rounded-full px-4 text-lg font-semibold',
                  isActivePath(pathname, item.href) && 'bg-ink-strong text-white'
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        )}
      </header>

      {/* Mobile bottom tab bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-50 flex h-[68px] items-center justify-around border-t border-sand bg-background/95 backdrop-blur md:hidden"
        aria-label="Tabs"
      >
        {tabNav.map((tab) => {
          const Icon = tabIcons[tab.icon]
          const active = isActivePath(pathname, tab.href)
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="flex min-h-11 min-w-16 flex-col items-center gap-0.5 text-[11px] font-semibold"
              aria-current={active ? 'page' : undefined}
            >
              <span className={cn('flex h-8 w-14 items-center justify-center rounded-full', active && 'bg-ink-strong text-white')}>
                <Icon className="h-5 w-5" />
              </span>
              {tab.name}
            </Link>
          )
        })}
      </nav>
    </>
  )
}
