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
    <section className="mx-auto max-w-3xl px-6 py-16">
      {aboutMe ? (
        <div className="space-y-8">
          {aboutMe.profile_image_url && (
            <div className="relative mx-auto h-32 w-32 overflow-hidden rounded-full bg-secondary">
              <Image
                src={aboutMe.profile_image_url || "/placeholder.svg"}
                alt={aboutMe.title}
                fill
                className="object-cover"
                sizes="128px"
              />
            </div>
          )}
          <div className="text-center">
            <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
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
          <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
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
