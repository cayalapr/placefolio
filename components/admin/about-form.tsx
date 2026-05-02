'use client'

import React from "react"

import { useState } from 'react'
import Image from 'next/image'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { upsertAboutMe } from '@/app/admin/actions'
import type { AboutMe } from '@/lib/types'

interface AboutFormProps {
  aboutMe?: AboutMe | null
  onSuccess?: () => void
}

export function AboutForm({ aboutMe, onSuccess }: AboutFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(aboutMe?.profile_image_url || null)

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    const formData = new FormData(e.currentTarget)
    
    if (aboutMe?.profile_image_url && !formData.get('profile_image')) {
      formData.set('existing_image_url', aboutMe.profile_image_url)
    }

    const result = await upsertAboutMe(formData)

    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    setSuccess(true)
    setLoading(false)
    
    if (onSuccess) {
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}
      
      {success && (
        <div className="rounded-md bg-green-500/10 px-4 py-3 text-sm text-green-600">
          About page updated successfully!
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="title">Name / Title *</Label>
        <Input
          id="title"
          name="title"
          defaultValue={aboutMe?.title || ''}
          required
          placeholder="Your name"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="subtitle">Tagline</Label>
        <Input
          id="subtitle"
          name="subtitle"
          defaultValue={aboutMe?.subtitle || ''}
          placeholder="e.g., Travel enthusiast & food lover"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="body">Bio</Label>
        <Textarea
          id="body"
          name="body"
          defaultValue={aboutMe?.body || ''}
          placeholder="Tell visitors about yourself..."
          className="min-h-[150px]"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="profile_image">Profile Photo</Label>
        <Input
          id="profile_image"
          name="profile_image"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />
        {imagePreview && (
          <div className="relative mt-2 h-32 w-32 overflow-hidden rounded-full bg-muted">
            <Image
              src={imagePreview || "/placeholder.svg"}
              alt="Preview"
              fill
              className="object-cover"
            />
          </div>
        )}
      </div>

      <div className="pt-4">
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save About Page
        </Button>
      </div>
    </form>
  )
}
