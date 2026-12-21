'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Loader2, X, GripVertical, ImageOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import type { HomepageSettings, Place } from '@/lib/types'

interface HomepageFormProps {
  settings: HomepageSettings | null
  allPlaces: Place[]
}

export function HomepageForm({ settings, allPlaces }: HomepageFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [imagePreview, setImagePreview] = useState<string | null>(settings?.hero_image_url || null)
  const [selectedPlaceIds, setSelectedPlaceIds] = useState<string[]>(settings?.featured_place_ids || [])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const togglePlace = (placeId: string) => {
    setSelectedPlaceIds(prev => {
      if (prev.includes(placeId)) {
        return prev.filter(id => id !== placeId)
      }
      if (prev.length >= 5) {
        return prev
      }
      return [...prev, placeId]
    })
  }

  const removePlace = (placeId: string) => {
    setSelectedPlaceIds(prev => prev.filter(id => id !== placeId))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    formData.set('featured_place_ids', JSON.stringify(selectedPlaceIds))
    
    if (settings?.hero_image_url && !formData.get('hero_image')) {
      formData.set('existing_image_url', settings.hero_image_url)
    }

    try {
      const response = await fetch('/api/admin/homepage', {
        method: 'POST',
        body: formData,
      })
      
      const result = await response.json()

      if (!response.ok || result.error) {
        setError(result.error || 'Failed to save changes')
        setLoading(false)
      } else {
        router.push('/admin')
        router.refresh()
      }
    } catch (err) {
      if (err instanceof Error) {
        setError(`Error: ${err.message}`)
      } else {
        setError('An unexpected error occurred. Please try again.')
      }
      setLoading(false)
    }
  }

  const selectedPlaces = selectedPlaceIds
    .map(id => allPlaces.find(p => p.id === id))
    .filter(Boolean) as Place[]

  const availablePlaces = allPlaces.filter(p => !selectedPlaceIds.includes(p.id))

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Hero Section */}
      <div className="space-y-6">
        <h2 className="text-lg font-medium">Hero Section</h2>
        
        <div className="space-y-2">
          <Label htmlFor="hero_title">Hero Title</Label>
          <Input
            id="hero_title"
            name="hero_title"
            defaultValue={settings?.hero_title || 'My Places'}
            placeholder="Welcome to My Places"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="hero_subtitle">Hero Subtitle</Label>
          <Textarea
            id="hero_subtitle"
            name="hero_subtitle"
            defaultValue={settings?.hero_subtitle || ''}
            placeholder="A personal collection of favorite restaurants, bars, and experiences from my travels."
            rows={2}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="hero_image">Hero Background Image</Label>
          <Input
            id="hero_image"
            name="hero_image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />
          {imagePreview && (
            <div className="relative mt-2 aspect-[3/1] w-full overflow-hidden rounded-lg border">
              <Image
                src={imagePreview || "/placeholder.svg"}
                alt="Hero preview"
                fill
                className="object-cover"
              />
            </div>
          )}
        </div>
      </div>

      {/* Featured Places Section */}
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-medium">Featured Places</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Select up to 5 places to feature on the homepage. These will appear in a dedicated section.
          </p>
        </div>

        {/* Selected Places */}
        {selectedPlaces.length > 0 && (
          <div className="space-y-2">
            <Label>Selected ({selectedPlaces.length}/5)</Label>
            <div className="space-y-2">
              {selectedPlaces.map((place, index) => (
                <div
                  key={place.id}
                  className="flex items-center gap-3 rounded-lg border bg-muted/50 p-3"
                >
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground w-6">
                    {index + 1}.
                  </span>
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-muted">
                    {place.header_image_url ? (
                      <Image
                        src={place.header_image_url}
                        alt={place.title}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ImageOff className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{place.title}</p>
                    <p className="text-xs text-muted-foreground capitalize">{place.category}</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removePlace(place.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Available Places */}
        <div className="space-y-2">
          <Label>Available Places</Label>
          <div className="max-h-64 overflow-y-auto rounded-lg border">
            {availablePlaces.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground text-center">
                {allPlaces.length === 0 
                  ? 'No places created yet. Add some places first!'
                  : 'All places have been selected.'}
              </p>
            ) : (
              <div className="divide-y">
                {availablePlaces.map(place => (
                  <label
                    key={place.id}
                    className="flex items-center gap-3 p-3 hover:bg-muted/50 cursor-pointer"
                  >
                    <Checkbox
                      checked={selectedPlaceIds.includes(place.id)}
                      onCheckedChange={() => togglePlace(place.id)}
                      disabled={selectedPlaceIds.length >= 5 && !selectedPlaceIds.includes(place.id)}
                    />
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-muted">
                      {place.header_image_url ? (
                        <Image
                          src={place.header_image_url}
                          alt={place.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ImageOff className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{place.title}</p>
                      <p className="text-xs text-muted-foreground capitalize">{place.category}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Changes
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
