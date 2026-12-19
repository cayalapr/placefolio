import Link from 'next/link'
import { siteNav } from '@/lib/nav'

export function SiteFooter() {
  return (
    <footer className="mt-16 rounded-t-[32px] bg-ink-strong text-white md:rounded-t-[48px]">
      <div className="mx-auto max-w-[1440px] px-5 py-12 md:px-14 md:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div>
            <span className="text-4xl font-bold tracking-[-0.04em] md:text-[44px]">Placefolio</span>
            <p className="mt-2 text-[#C9BEAD]">A personal collection of favorite places.</p>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Footer">
            {siteNav.map((item) => (
              <Link key={item.href} href={item.href} className="py-2 text-[#C9BEAD] hover:text-white">
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
        <p className="mt-10 max-w-2xl text-[13px] leading-relaxed text-[#C9BEAD]">
          Some links are affiliate links. If you buy or book through them, I may earn a small
          commission at no extra cost to you.
        </p>
      </div>
    </footer>
  )
}
