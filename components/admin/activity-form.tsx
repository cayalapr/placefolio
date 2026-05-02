'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createActivity, updateActivity } from '@/app/admin/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Spinner } from '@/components/ui/spinner'
import { Card } from '@/components/ui/card'
import type { Activity } from '@/lib/types'

interface ActivityFormProps {
  activity?: Activity | null
  onSuccess?: () => void
}

export function ActivityForm({ activity, onSuccess }: ActivityFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(activity?.image_url || null)
  const [isFeatured, setIsFeatured] = useState(activity?.is_featured || false)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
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

    try {
      const formData = new FormData(e.currentTarget)
      formData.set('is_featured', isFeatured.toString())

      if (imageFile) {
        formData.set('activity_image', imageFile)
      } else if (activity?.image_url) {
        formData.set('existing_image_url', activity.image_url)
      }

      const result = activity
        ? await updateActivity(activity.id, formData)
        : await createActivity(formData)

      if (result.error) {
        setError(result.error)
        setLoading(false)
        return
      }

      setLoading(false)
      if (onSuccess) {
        onSuccess()
      } else {
        router.push('/admin/activities')
        router.refresh()
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(errorMessage)
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Card className="border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-800">{error}</p>
        </Card>
      )}

      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          name="title"
          required
          defaultValue={activity?.title || ''}
          placeholder="Event title"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={activity?.description || ''}
          placeholder="Event description"
          rows={4}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="date">Date & Time *</Label>
        <Input
          id="date"
          name="date"
          type="datetime-local"
          required
          defaultValue={activity?.date ? new Date(activity.date).toISOString().slice(0, 16) : ''}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          name="location"
          defaultValue={activity?.location || ''}
          placeholder="Event location"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="registration_url">Registration URL</Label>
        <Input
          id="registration_url"
          name="registration_url"
          type="url"
          defaultValue={activity?.registration_url || ''}
          placeholder="https://example.com/register"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="activity_image">Event Image</Label>
        {imagePreview && (
          <div className="relative mb-4 h-48 w-full overflow-hidden rounded-lg border border-border bg-muted">
            <img
              src={imagePreview}
              alt="Preview"
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <Input
          id="activity_image"
          name="activity_image"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />
      </div>

      <div className="flex items-center gap-3">
        <input
          id="is_featured"
          type="checkbox"
          checked={isFeatured}
          onChange={(e) => setIsFeatured(e.target.checked)}
          className="h-4 w-4 rounded border-border"
        />
        <Label htmlFor="is_featured" className="mb-0 cursor-pointer">
          Featured Activity
        </Label>
      </div>

      <div className="flex gap-3">
        <Button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2"
        >
          {loading && <Spinner className="h-4 w-4" />}
          {activity ? 'Update Activity' : 'Create Activity'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
