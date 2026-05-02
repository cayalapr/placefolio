'use client'

import Image from 'next/image'
import { ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { SidebarCTA } from '@/lib/types'

interface SidebarCTACardProps extends SidebarCTA {}

export function SidebarCTACard({
  title,
  description,
  buttonLabel,
  buttonUrl,
  imageUrl,
}: SidebarCTACardProps) {
  return (
    <Card className="overflow-hidden rounded-none border-border">
      {imageUrl && (
        <div className="relative aspect-video w-full">
          <Image
            src={imageUrl || "/placeholder.svg"}
            alt={title}
            fill
            className="object-cover"
          />
        </div>
      )}
      <CardContent className="p-4">
        <h3 className="font-serif font-semibold text-foreground">{title}</h3>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{description}</p>
        )}
        <Button asChild className="mt-3 w-full" size="sm">
          <a href={buttonUrl} target="_blank" rel="noopener noreferrer">
            {buttonLabel}
            <ExternalLink className="ml-2 h-3 w-3" />
          </a>
        </Button>
      </CardContent>
    </Card>
  )
}
