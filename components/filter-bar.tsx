'use client'

import { useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { SlidersHorizontal, Search } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { categoryLabels, type PlaceCategory } from '@/lib/types'

interface FilterBarProps {
  locations: string[]
  tags: string[]
  /** "hero": includes a Category field and navigates to the category page. "listing": filters the current page. */
  mode?: 'hero' | 'listing'
  showSort?: boolean
  className?: string
}

const fieldLabel = 'text-[11px] font-semibold uppercase tracking-wide text-muted-foreground'
const fieldInput =
  'mt-1 h-7 w-full bg-transparent text-[15px] font-medium text-foreground outline-none placeholder:text-muted-foreground'

export function FilterBar({ locations, tags, mode = 'listing', showSort, className }: FilterBarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const [sheetOpen, setSheetOpen] = useState(false)

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const next = new URLSearchParams()
    for (const key of ['q', 'location', 'tag', 'sort']) {
      const v = String(data.get(key) ?? '').trim()
      if (v) next.set(key, v)
    }
    const category = String(data.get('category') ?? '')
    const base = mode === 'hero' ? (category ? `/${category}` : '/places') : pathname
    const qs = next.toString()
    router.push(qs ? `${base}?${qs}` : base)
    setSheetOpen(false)
  }

  const fields = (stacked: boolean) => {
    const wrap = (children: React.ReactNode, key: string) => (
      <label
        key={key}
        className={cn('block min-w-0 flex-1 px-5', stacked ? 'rounded-2xl bg-card py-3' : 'py-1')}
      >
        {children}
      </label>
    )
    return [
      wrap(
        <>
          <span className={fieldLabel}>Search</span>
          <input name="q" defaultValue={params.get('q') ?? ''} placeholder="Name or keyword" className={fieldInput} />
        </>,
        'q'
      ),
      mode === 'hero' &&
        wrap(
          <>
            <span className={fieldLabel}>Category</span>
            <select name="category" className={fieldInput} defaultValue="">
              <option value="">All</option>
              {(Object.keys(categoryLabels) as PlaceCategory[]).map((c) => (
                <option key={c} value={c}>{categoryLabels[c]}</option>
              ))}
            </select>
          </>,
          'category'
        ),
      wrap(
        <>
          <span className={fieldLabel}>Location</span>
          <select name="location" className={fieldInput} defaultValue={params.get('location') ?? ''}>
            <option value="">Anywhere</option>
            {locations.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </>,
        'location'
      ),
      wrap(
        <>
          <span className={fieldLabel}>Vibe</span>
          <select name="tag" className={fieldInput} defaultValue={params.get('tag') ?? ''}>
            <option value="">Any</option>
            {tags.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </>,
        'tag'
      ),
      showSort &&
        wrap(
          <>
            <span className={fieldLabel}>Sort</span>
            <select name="sort" className={fieldInput} defaultValue={params.get('sort') ?? 'newest'}>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="az">A to Z</option>
            </select>
          </>,
          'sort'
        ),
    ].filter(Boolean)
  }

  const submitBtn = (
    <button
      type="submit"
      className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-ink-strong px-8 text-sm font-semibold text-white hover:bg-black"
    >
      {mode === 'hero' ? 'Explore' : 'Apply'}
    </button>
  )

  return (
    <div className={className}>
      {/* Desktop / tablet: docked bar */}
      <form
        onSubmit={submit}
        className="hidden items-center gap-2 rounded-[28px] bg-card p-3 shadow-soft md:flex [&>label+label]:border-l [&>label+label]:border-sand"
      >
        {fields(false)}
        {submitBtn}
      </form>

      {/* Mobile: search + Filters sheet */}
      <div className="flex gap-2 md:hidden">
        <form onSubmit={submit} className="flex flex-1 items-center gap-2 rounded-[24px] bg-card px-4 shadow-soft">
          <Search className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
          <input
            name="q"
            defaultValue={params.get('q') ?? ''}
            placeholder="Search places"
            aria-label="Search"
            className="h-12 w-full bg-transparent text-base outline-none"
          />
        </form>
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-ink-strong px-5 text-sm font-semibold text-white"
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="rounded-t-[32px] bg-background">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <form onSubmit={submit} className="flex flex-col gap-3 px-4 pb-6">
              {fields(true)}
              {submitBtn}
            </form>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  )
}
