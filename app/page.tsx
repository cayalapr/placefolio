import Image from 'next/image'
import { PlacesGrid } from '@/components/places-grid'
import { PlacesCarousel } from '@/components/places-carousel'
import { getRecentPlaces, getHomepageSettings, getFeaturedPlaces } from '@/lib/data'

export default async function HomePage() {
  const [settings, recentPlaces] = await Promise.all([
    getHomepageSettings(),
    getRecentPlaces(5),
  ])

  const featuredPlaces = settings?.featured_place_ids?.length 
    ? await getFeaturedPlaces(settings.featured_place_ids)
    : []

  const heroTitle = settings?.hero_title || 'My Places'
  const heroSubtitle = settings?.hero_subtitle || 'A personal collection of favorite restaurants, bars, and experiences from my travels.'
  const heroImage = settings?.hero_image_url

  return (
    <div>
      {/* Hero Section */}
      <section className="relative">
        {heroImage ? (
          <div className="relative h-[50vh] min-h-[400px] w-full">
            <Image
              src={heroImage || "/placeholder.svg"}
              alt="Hero background"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-foreground/40" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center px-6">
                <h1 className="font-serif text-4xl font-bold tracking-tight text-balance text-primary-foreground sm:text-5xl lg:text-6xl">
                  {heroTitle}
                </h1>
                {heroSubtitle && (
                  <p className="mt-4 text-lg text-primary-foreground/90 text-balance max-w-2xl mx-auto sm:text-xl leading-relaxed">
                    {heroSubtitle}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-secondary py-20 sm:py-28">
            <div className="mx-auto max-w-6xl px-6 text-center">
              <h1 className="font-serif text-4xl font-bold tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl">
                {heroTitle}
              </h1>
              {heroSubtitle && (
                <p className="mt-4 text-lg text-muted-foreground text-balance max-w-2xl mx-auto sm:text-xl leading-relaxed">
                  {heroSubtitle}
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Featured Places Section */}
      {featuredPlaces.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="mb-10">
            <h2 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">
              Featured Places
            </h2>
            <p className="mt-2 text-muted-foreground leading-relaxed">
              Hand-picked favorites you should not miss.
            </p>
          </div>
          <PlacesGrid places={featuredPlaces} />
        </section>
      )}

      {/* New Places Section */}
      <section className="mx-auto max-w-6xl px-6 py-16 border-t border-border">
        <div className="mb-10">
          <h2 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">
            New Places
          </h2>
          <p className="mt-2 text-muted-foreground leading-relaxed">
            Recently added to the collection.
          </p>
        </div>
        <PlacesCarousel 
          places={recentPlaces} 
          emptyMessage="No places added yet. Check back soon!"
        />
      </section>
    </div>
  )
}
