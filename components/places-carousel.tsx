'use client'

import { useState, useEffect } from 'react'
import type { Place } from '@/lib/types'
import { PlaceCard } from './place-card'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PlacesCarouselProps {
  places: Place[]
  emptyMessage?: string
}

export function PlacesCarousel({ places, emptyMessage = 'No places found.' }: PlacesCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [itemsPerView, setItemsPerView] = useState(3)

  // Update items per view based on screen size
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setItemsPerView(1)
      } else if (window.innerWidth < 1024) {
        setItemsPerView(2)
      } else {
        setItemsPerView(3)
      }
    }

    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  if (places.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center bg-secondary/50 border border-border">
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    )
  }

  const maxIndex = Math.max(0, places.length - itemsPerView)
  const canGoNext = currentIndex < maxIndex
  const canGoPrev = currentIndex > 0

  const handlePrev = () => {
    setCurrentIndex(Math.max(0, currentIndex - 1))
  }

  const handleNext = () => {
    setCurrentIndex(Math.min(maxIndex, currentIndex + 1))
  }

  const visiblePlaces = places.slice(currentIndex, currentIndex + itemsPerView)

  return (
    <div className="space-y-6">
      <div className="relative">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePlaces.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>
      </div>

      {places.length > itemsPerView && (
        <div className="flex items-center justify-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={handlePrev}
            disabled={!canGoPrev}
            className="h-10 w-10 rounded-none"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Previous places</span>
          </Button>

          <div className="flex gap-2">
            {Array.from({ length: Math.ceil(places.length / itemsPerView) }).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i * itemsPerView)}
                className={`h-2 rounded-full transition-all ${
                  i * itemsPerView <= currentIndex && currentIndex < (i + 1) * itemsPerView
                    ? 'w-6 bg-foreground'
                    : 'w-2 bg-border'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={handleNext}
            disabled={!canGoNext}
            className="h-10 w-10 rounded-none"
          >
            <ChevronRight className="h-4 w-4" />
            <span className="sr-only">Next places</span>
          </Button>
        </div>
      )}
    </div>
  )
}
