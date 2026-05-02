'use client'

import type { GoogleMapConfig } from '@/lib/types'

interface GoogleMapsCardProps {
  config: GoogleMapConfig
  title: string
}

export function GoogleMapsCard({ config, title }: GoogleMapsCardProps) {
  if (!config.enabled || !config.embedUrl) {
    return null
  }

  return (
    <div className="border border-border overflow-hidden bg-card">
      <div className="aspect-video w-full">
        <iframe
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          src={config.embedUrl}
          title={`Map for ${title}`}
        />
      </div>
    </div>
  )
}
