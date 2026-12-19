'use client'

import React from "react"

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { createPlace, updatePlace } from '@/app/admin/actions'
import type { Place, PlaceCategory, CallToAction, SidebarCTA, GoogleMapConfig } from '@/lib/types'

interface PlaceFormProps {
  place?: Place
  onSuccess?: () => void
}

export function PlaceForm({ place, onSuccess }: PlaceFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [category, setCategory] = useState<PlaceCategory>(place?.category || 'places')
  const [ctas, setCtas] = useState<CallToAction[]>(place?.ctas || [])
  const [sidebarCTAs, setSidebarCTAs] = useState<SidebarCTA[]>(place?.sidebar_ctas || [])
  const [imagePreview, setImagePreview] = useState<string | null>(place?.header_image_url || null)
  const [sidebarCTAImagePreviews, setSidebarCTAImagePreviews] = useState<Record<number, string>>({})
  const [sidebarCTAImageFiles, setSidebarCTAImageFiles] = useState<Record<number, File>>({})
  const [googleMapConfig, setGoogleMapConfig] = useState<GoogleMapConfig>(place?.google_map_config || { enabled: false, embedUrl: '' })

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

  const addCta = () => {
    setCtas([...ctas, { label: '', url: '' }])
  }

  const updateCta = (index: number, field: 'label' | 'url', value: string) => {
    const newCtas = [...ctas]
    newCtas[index][field] = value
    setCtas(newCtas)
  }

  const removeCta = (index: number) => {
    setCtas(ctas.filter((_, i) => i !== index))
  }

  const addSidebarCTA = () => {
    setSidebarCTAs([...sidebarCTAs, { title: '', buttonLabel: '', buttonUrl: '' }])
  }

  const updateSidebarCTA = (index: number, field: keyof SidebarCTA, value: string) => {
    const newSidebarCTAs = [...sidebarCTAs]
    newSidebarCTAs[index] = { ...newSidebarCTAs[index], [field]: value }
    setSidebarCTAs(newSidebarCTAs)
  }

  const removeSidebarCTA = (index: number) => {
    setSidebarCTAs(sidebarCTAs.filter((_, i) => i !== index))
    // Remove image preview and file for deleted CTA
    const newPreviews = { ...sidebarCTAImagePreviews }
    const newFiles = { ...sidebarCTAImageFiles }
    delete newPreviews[index]
    delete newFiles[index]
    setSidebarCTAImagePreviews(newPreviews)
    setSidebarCTAImageFiles(newFiles)
  }

  const handleSidebarCTAImageChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Store the file for upload
      setSidebarCTAImageFiles({ ...sidebarCTAImageFiles, [index]: file })
      
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setSidebarCTAImagePreviews({ ...sidebarCTAImagePreviews, [index]: reader.result as string })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    e.stopPropagation()
    
    setLoading(true)
    setError(null)

    try {
      const formData = new FormData(e.currentTarget)
      formData.set('category', category)
      formData.set('ctas', JSON.stringify(ctas.filter(cta => cta.label && cta.url)))
      
      // Add sidebar CTA image files to formData
      Object.entries(sidebarCTAImageFiles).forEach(([index, file]) => {
        formData.append(`sidebar_cta_image_${index}`, file)
      })
      
      // Store existing image URLs for CTAs that don't have new uploads
      const existingImageUrls = sidebarCTAs.map((cta, index) => 
        !sidebarCTAImageFiles[index] && cta.imageUrl ? cta.imageUrl : null
      )
      formData.set('sidebar_cta_existing_image_urls', JSON.stringify(existingImageUrls))
      formData.set('sidebar_ctas', JSON.stringify(sidebarCTAs.filter(cta => cta.title && cta.buttonLabel && cta.buttonUrl)))
      formData.set('google_map_config', JSON.stringify(googleMapConfig))
      
      // Check if a new image was selected - if not, preserve the existing image URL
      const headerImageFile = formData.get('header_image') as File | null
      const hasNewImage = headerImageFile && headerImageFile.size > 0
      
      if (place?.header_image_url && !hasNewImage) {
        formData.set('existing_image_url', place.header_image_url)
      }

      const result = place 
        ? await updatePlace(place.id, formData)
        : await createPlace(formData)

      if (result.error) {
        setError(result.error)
        setLoading(false)
        return
      }

      setLoading(false)
      
      if (onSuccess) {
        onSuccess()
      } else {
        // Navigate and refresh
        router.push('/admin/places')
        router.refresh()
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      console.error('[v0] Form submission error:', err)
      setError(errorMessage)
      setLoading(false)
    }
  }

  const handleGoogleMapEnabledChange = (enabled: boolean) => {
    setGoogleMapConfig({ ...googleMapConfig, enabled })
  }

  const handleGoogleMapUrlChange = (embedUrl: string) => {
    setGoogleMapConfig({ ...googleMapConfig, embedUrl })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Select value={category} onValueChange={(v) => setCategory(v as PlaceCategory)}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="places">Places</SelectItem>
            <SelectItem value="food">Food</SelectItem>
            <SelectItem value="drinks">Drinks</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          name="title"
          defaultValue={place?.title}
          required
          placeholder="e.g., The Best Coffee Shop in Tokyo"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="subtitle">Subtitle</Label>
        <Input
          id="subtitle"
          name="subtitle"
          defaultValue={place?.subtitle || ''}
          placeholder="e.g., A hidden gem in Shibuya"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="location_label">Location label</Label>
          <Input id="location_label" name="location_label" defaultValue={place?.location_label || ''} placeholder="e.g., Shibuya, Tokyo" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="price_label">Price</Label>
          <Input id="price_label" name="price_label" defaultValue={place?.price_label || ''} placeholder="$, $$ or $$$" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="tags">Tags</Label>
          <Input id="tags" name="tags" defaultValue={(place?.tags ?? []).join(', ')} placeholder="cozy, date night" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="body">Description</Label>
        <Textarea
          id="body"
          name="body"
          defaultValue={place?.body || ''}
          placeholder="Tell the story of this place..."
          className="min-h-[150px]"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="header_image">Header Image</Label>
        <Input
          id="header_image"
          name="header_image"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />
        {imagePreview && (
          <div className="relative mt-2 aspect-video w-full max-w-md overflow-hidden rounded-md bg-muted">
            <Image
              src={imagePreview || "/placeholder.svg"}
              alt="Preview"
              fill
              className="object-cover"
            />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="google_maps_url">Google Maps URL</Label>
        <Input
          id="google_maps_url"
          name="google_maps_url"
          type="url"
          defaultValue={place?.google_maps_url || ''}
          placeholder="https://maps.google.com/..."
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Call to Actions</Label>
          <Button type="button" variant="outline" size="sm" onClick={addCta}>
            <Plus className="mr-1 h-4 w-4" />
            Add Link
          </Button>
        </div>
        {ctas.map((cta, index) => (
          <div key={index} className="flex items-start gap-2">
            <Input
              placeholder="Label (e.g., Website)"
              value={cta.label}
              onChange={(e) => updateCta(index, 'label', e.target.value)}
              className="flex-1"
            />
            <Input
              placeholder="URL"
              type="url"
              value={cta.url}
              onChange={(e) => updateCta(index, 'url', e.target.value)}
              className="flex-1"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeCta(index)}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Sidebar CTA Cards</Label>
          <Button type="button" variant="outline" size="sm" onClick={addSidebarCTA}>
            <Plus className="mr-1 h-4 w-4" />
            Add Card
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Add promotional cards that appear in the sidebar on desktop.
        </p>
        {sidebarCTAs.map((cta, index) => (
          <div key={index} className="rounded-lg border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Card {index + 1}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeSidebarCTA(index)}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <Input
              placeholder="Title *"
              value={cta.title}
              onChange={(e) => updateSidebarCTA(index, 'title', e.target.value)}
            />
            <Input
              placeholder="Description (optional)"
              value={cta.description || ''}
              onChange={(e) => updateSidebarCTA(index, 'description', e.target.value)}
            />
            <div className="flex gap-2">
              <Input
                placeholder="Button Label *"
                value={cta.buttonLabel}
                onChange={(e) => updateSidebarCTA(index, 'buttonLabel', e.target.value)}
                className="flex-1"
              />
              <Input
                placeholder="Button URL *"
                type="url"
                value={cta.buttonUrl}
                onChange={(e) => updateSidebarCTA(index, 'buttonUrl', e.target.value)}
                className="flex-1"
              />
            </div>
            <div>
              <Label className="mb-2 block text-sm">Card Image (optional)</Label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => handleSidebarCTAImageChange(index, e)}
              />
              {(sidebarCTAImagePreviews[index] || cta.imageUrl) && (
                <div className="relative mt-2 aspect-video w-full max-w-xs overflow-hidden rounded-md bg-muted">
                  <Image
                    src={sidebarCTAImagePreviews[index] || cta.imageUrl || "/placeholder.svg"}
                    alt={`Preview for ${cta.title}`}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3 pt-4 border-t">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <input
              type="checkbox"
              id="enable_google_map"
              checked={googleMapConfig.enabled}
              onChange={(e) => handleGoogleMapEnabledChange(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="enable_google_map" className="font-medium cursor-pointer">
              Show Google Maps in Sidebar
            </Label>
          </div>
          {googleMapConfig.enabled && (
            <div className="space-y-2 ml-6">
              <Label htmlFor="google_map_embed_url">Google Maps Embed URL</Label>
              <Textarea
                id="google_map_embed_url"
                placeholder="Paste your Google Maps embed URL here. Get it from Google Maps → Share → Embed map → Copy the URL from the iframe src attribute."
                value={googleMapConfig.embedUrl}
                onChange={(e) => handleGoogleMapUrlChange(e.target.value)}
                className="min-h-20 font-mono text-xs"
              />
              <p className="text-xs text-muted-foreground">
                To get the embed URL: Open the location on Google Maps → Click "Share" → Select "Embed a map" → Copy the URL from the iframe's src attribute (between src=" and " ")
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {place ? 'Update' : 'Create'} Place
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
