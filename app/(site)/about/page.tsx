import Image from 'next/image'
import { getAboutMe } from '@/lib/data'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About | Placefolio',
  description: 'Learn more about me and my travels',
}

export default async function AboutPage() {
  const aboutMe = await getAboutMe()

  return (
    <section className="mx-auto max-w-3xl px-5 py-14 md:py-24">
      {aboutMe ? (
        <div className="space-y-8">
          {aboutMe.profile_image_url && (
            <div className="relative mx-auto h-40 w-40 overflow-hidden rounded-[var(--radius-card)] bg-secondary">
              <Image
                src={aboutMe.profile_image_url || "/placeholder.svg"}
                alt={aboutMe.title}
                fill
                className="object-cover"
                sizes="160px"
              />
            </div>
          )}
          <div className="text-center">
            <h1 className="heading-display text-[44px] md:text-[64px]">
              {aboutMe.title}
            </h1>
            {aboutMe.subtitle && (
              <p className="mt-3 text-xl text-muted-foreground leading-relaxed">
                {aboutMe.subtitle}
              </p>
            )}
          </div>
          {aboutMe.body && (
            <div className="max-w-none text-center">
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                {aboutMe.body}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center">
          <h1 className="heading-display text-[44px] md:text-[64px]">
            About Me
          </h1>
          <p className="mt-4 text-muted-foreground">
            About page content coming soon. Set it up in the admin panel!
          </p>
        </div>
      )}
    </section>
  )
}
