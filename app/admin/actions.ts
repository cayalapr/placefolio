'use server'

import { revalidatePath } from 'next/cache'
import { put } from '@vercel/blob'
import { createAdminClient } from '@/lib/supabase/admin'
import { generateSlug, sanitizeFilename } from '@/lib/utils'
import { addLog } from '@/lib/logger'
import type { PlaceCategory, CallToAction, SidebarCTA, GoogleMapConfig } from '@/lib/types'
import { getPlaceDraftById } from '@/lib/admin-data'


function parseTags(raw: FormDataEntryValue | null): string[] {
  return String(raw ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
}

export async function createPlace(formData: FormData) {
  const supabase = await createAdminClient()

  const title = formData.get('title') as string
  const subtitle = formData.get('subtitle') as string
  const body = formData.get('body') as string
  const category = formData.get('category') as PlaceCategory
  const googleMapsUrl = formData.get('google_maps_url') as string
  const headerImage = formData.get('header_image') as File | null
  const ctasJson = formData.get('ctas') as string
  const sidebarCtasJson = formData.get('sidebar_ctas') as string
  const googleMapConfigJson = formData.get('google_map_config') as string
  const existingImageUrlsJson = formData.get('sidebar_cta_existing_image_urls') as string

  let headerImageUrl: string | null = null

  if (headerImage && headerImage.size > 0) {
    const blob = await put(`places/${Date.now()}-${sanitizeFilename(headerImage.name)}`, headerImage, {
      access: 'public',
    })
    headerImageUrl = blob.url
  }

    let ctas: CallToAction[] = []
    try {
      ctas = ctasJson ? JSON.parse(ctasJson) : []
    } catch (err) {
      ctas = []
    }

    let sidebarCtas: SidebarCTA[] = []
    try {
      sidebarCtas = sidebarCtasJson ? JSON.parse(sidebarCtasJson) : []
    } catch (err) {
      sidebarCtas = []
    }

    // Parse existing image URLs
    let existingImageUrls: (string | null)[] = []
    try {
      existingImageUrls = existingImageUrlsJson ? JSON.parse(existingImageUrlsJson) : []
    } catch (err) {
      existingImageUrls = []
    }

    // Upload new sidebar CTA images and preserve existing ones
    for (let i = 0; i < sidebarCtas.length; i++) {
      const imageFile = formData.get(`sidebar_cta_image_${i}`) as File | null
      if (imageFile && imageFile.size > 0) {
        try {
          const blob = await put(`sidebar-ctas/${Date.now()}-${i}-${sanitizeFilename(imageFile.name)}`, imageFile, {
            access: 'public',
          })
          sidebarCtas[i].imageUrl = blob.url
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : String(error)
          await addLog({
            level: 'warning',
            category: 'place_update',
            message: `Failed to upload sidebar CTA image ${i} for place "${title}"`,
            details: { error: errorMsg, placeId: null, ctaIndex: i }
          })
        }
      } else if (existingImageUrls[i]) {
        // Preserve existing image URL if no new image was uploaded
        sidebarCtas[i].imageUrl = existingImageUrls[i] ?? undefined
      }
    }

    let googleMapConfig: GoogleMapConfig | null = null
    try {
      googleMapConfig = googleMapConfigJson ? JSON.parse(googleMapConfigJson) : null
    } catch (err) {
      googleMapConfig = null
    }

  const slug = generateSlug(title)

  const { error } = await supabase.from('places').insert({
    title,
    subtitle: subtitle || null,
    body: body || null,
    category,
    slug,
    google_maps_url: googleMapsUrl || null,
    header_image_url: headerImageUrl,
    ctas,
    sidebar_ctas: sidebarCtas,
    google_map_config: googleMapConfig,
    location_label: (formData.get('location_label') as string) || null,
    price_label: (formData.get('price_label') as string) || null,
    tags: parseTags(formData.get('tags')),
  })

  if (error) {
    console.error('Error creating place:', error)
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  return { success: true }
}

export async function updatePlace(id: string, formData: FormData) {
  try {
    const supabase = await createAdminClient()

    const title = formData.get('title') as string
    const subtitle = formData.get('subtitle') as string
    const body = formData.get('body') as string
    const category = formData.get('category') as PlaceCategory
    const googleMapsUrl = formData.get('google_maps_url') as string
    const headerImage = formData.get('header_image') as File | null
    const existingImageUrl = formData.get('existing_image_url') as string
    const ctasJson = formData.get('ctas') as string
    const sidebarCtasJson = formData.get('sidebar_ctas') as string
    const existingImageUrlsJson = formData.get('sidebar_cta_existing_image_urls') as string
    const googleMapConfigJson = formData.get('google_map_config') as string

    // Validate required fields
    if (!title || !category) {
      return { error: 'Missing required fields: title and category are required' }
    }

    await addLog({
      level: 'info',
      category: 'place_update',
      message: `Starting place update for "${title}" (ID: ${id})`,
      details: { placeId: id, category }
    })

    let headerImageUrl: string | null = existingImageUrl || null

    if (headerImage && headerImage.size > 0) {
      try {
        const blob = await put(`places/${Date.now()}-${sanitizeFilename(headerImage.name)}`, headerImage, {
          access: 'public',
        })
        headerImageUrl = blob.url
        await addLog({
          level: 'info',
          category: 'place_update',
          message: `Successfully uploaded header image for place "${title}"`,
          details: { imageUrl: headerImageUrl }
        })
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error)
        await addLog({
          level: 'error',
          category: 'place_update',
          message: `Failed to upload header image for place "${title}"`,
          details: { error: errorMsg, placeId: id }
        })
        throw error
      }
    }

    let ctas: CallToAction[] = []
    try {
      ctas = ctasJson ? JSON.parse(ctasJson) : []
    } catch {
      ctas = []
    }

    let sidebarCtas: SidebarCTA[] = []
    try {
      sidebarCtas = sidebarCtasJson ? JSON.parse(sidebarCtasJson) : []
    } catch {
      sidebarCtas = []
    }

    // Parse existing image URLs
    let existingImageUrls: (string | null)[] = []
    try {
      existingImageUrls = existingImageUrlsJson ? JSON.parse(existingImageUrlsJson) : []
    } catch {
      existingImageUrls = []
    }

    // Upload new sidebar CTA images and preserve existing ones
    for (let i = 0; i < sidebarCtas.length; i++) {
      const imageFile = formData.get(`sidebar_cta_image_${i}`) as File | null
      if (imageFile && imageFile.size > 0) {
        try {
          const blob = await put(`sidebar-ctas/${Date.now()}-${i}-${sanitizeFilename(imageFile.name)}`, imageFile, {
            access: 'public',
          })
          sidebarCtas[i].imageUrl = blob.url
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : String(error)
          await addLog({
            level: 'warning',
            category: 'place_update',
            message: `Failed to upload sidebar CTA image ${i} for place "${title}"`,
            details: { error: errorMsg, placeId: id, ctaIndex: i }
          })
        }
      } else if (existingImageUrls[i]) {
        // Preserve existing image URL if no new image was uploaded
        sidebarCtas[i].imageUrl = existingImageUrls[i] ?? undefined
      }
    }

    let googleMapConfig: GoogleMapConfig | null = null
    try {
      googleMapConfig = googleMapConfigJson ? JSON.parse(googleMapConfigJson) : null
    } catch (err) {
      googleMapConfig = null
    }

    const slug = generateSlug(title)

    const { error } = await supabase
      .from('places')
      .update({
        title,
        subtitle: subtitle || null,
        body: body || null,
        category,
        slug,
        google_maps_url: googleMapsUrl || null,
        header_image_url: headerImageUrl,
        ctas,
        sidebar_ctas: sidebarCtas,
        google_map_config: googleMapConfig,
        location_label: (formData.get('location_label') as string) || null,
        price_label: (formData.get('price_label') as string) || null,
        tags: parseTags(formData.get('tags')),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      await addLog({
        level: 'error',
        category: 'place_update',
        message: `Database error updating place "${title}": ${error.message}`,
        details: { 
          error: error.message,
          placeId: id,
          code: error.code,
          details: error.details
        }
      })
      return { error: error.message }
    }

    await addLog({
      level: 'info',
      category: 'place_update',
      message: `Successfully updated place "${title}"`,
      details: { placeId: id }
    })

    // Revalidate cache and return result
    revalidatePath('/', 'layout')
    return { success: true }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
    await addLog({
      level: 'error',
      category: 'place_update',
      message: `Unexpected error during place update: ${errorMessage}`,
      details: { 
        error: errorMessage,
        placeId: id,
        stack: err instanceof Error ? err.stack : undefined
      }
    })
    return { error: errorMessage }
  }
}

export async function deletePlace(id: string) {
  const supabase = await createAdminClient()

  const { error } = await supabase.from('places').delete().eq('id', id)

  if (error) {
    console.error('Error deleting place:', error)
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  return { success: true }
}

export async function upsertAboutMe(formData: FormData) {
  try {
    const supabase = await createAdminClient()

    const title = formData.get('title') as string
    const subtitle = formData.get('subtitle') as string
    const body = formData.get('body') as string
    const profileImage = formData.get('profile_image') as File | null
    const existingImageUrl = formData.get('existing_image_url') as string

    let profileImageUrl: string | null = existingImageUrl || null

    if (profileImage && profileImage.size > 0) {
      const blob = await put(`about/${Date.now()}-${sanitizeFilename(profileImage.name)}`, profileImage, {
        access: 'public',
      })
      profileImageUrl = blob.url
    }

    // Check if about_me exists
    const { data: existing } = await supabase.from('about_me').select('id').limit(1).single()

    if (existing) {
      const { error } = await supabase
        .from('about_me')
        .update({
          title,
          subtitle: subtitle || null,
          body: body || null,
          profile_image_url: profileImageUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)

      if (error) {
        console.error('Error updating about me:', error)
        return { error: error.message }
      }
    } else {
      const { error } = await supabase.from('about_me').insert({
        title,
        subtitle: subtitle || null,
        body: body || null,
        profile_image_url: profileImageUrl,
      })

      if (error) {
        console.error('Error creating about me:', error)
        return { error: error.message }
      }
    }

    revalidatePath('/about')
    return { success: true }
  } catch (err) {
    console.error('Unexpected error in upsertAboutMe:', err)
    const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
    return { error: errorMessage }
  }
}

export async function upsertHomepageSettings(formData: FormData) {
  try {
    const supabase = await createAdminClient()

    const heroTitle = formData.get('hero_title') as string
    const heroSubtitle = formData.get('hero_subtitle') as string
    const heroImage = formData.get('hero_image') as File | null
    const existingImageUrl = formData.get('existing_image_url') as string
    const featuredPlaceIdsJson = formData.get('featured_place_ids') as string

    let heroImageUrl: string | null = existingImageUrl || null

    if (heroImage && heroImage.size > 0) {
      try {
        console.log('[v0] Uploading hero image:', heroImage.name, heroImage.size)
        const sanitized = sanitizeFilename(heroImage.name)
        console.log('[v0] Sanitized filename:', sanitized)
        const blob = await put(`homepage/${Date.now()}-${sanitized}`, heroImage, {
          access: 'public',
        })
        heroImageUrl = blob.url
        console.log('[v0] Hero image uploaded successfully:', heroImageUrl)
      } catch (uploadError) {
        console.error('[v0] Error uploading hero image:', uploadError)
        const errorMessage = uploadError instanceof Error ? uploadError.message : 'Unknown error'
        return { error: `Failed to upload image: ${errorMessage}` }
      }
    }

    let featuredPlaceIds: string[] = []
    try {
      featuredPlaceIds = featuredPlaceIdsJson ? JSON.parse(featuredPlaceIdsJson) : []
    } catch {
      featuredPlaceIds = []
    }

    console.log('[v0] Saving homepage settings to database')

    // Check if homepage_settings exists
    const { data: existing, error: checkError } = await supabase.from('homepage_settings').select('id').limit(1).single()

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('[v0] Error checking homepage_settings:', checkError)
      const errorMessage = checkError instanceof Error ? checkError.message : String(checkError)
      return { error: errorMessage }
    }

    if (existing) {
      console.log('[v0] Updating existing homepage_settings')
      const { error } = await supabase
        .from('homepage_settings')
        .update({
          hero_title: heroTitle,
          hero_subtitle: heroSubtitle || null,
          hero_image_url: heroImageUrl,
          featured_place_ids: featuredPlaceIds,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing.id)

      if (error) {
        console.error('[v0] Error updating homepage settings:', error)
        const errorMessage = error instanceof Error ? error.message : String(error)
        return { error: errorMessage }
      }
      console.log('[v0] Homepage settings updated successfully')
    } else {
      console.log('[v0] Creating new homepage_settings')
      const { error } = await supabase.from('homepage_settings').insert({
        hero_title: heroTitle,
        hero_subtitle: heroSubtitle || null,
        hero_image_url: heroImageUrl,
        featured_place_ids: featuredPlaceIds,
      })

      if (error) {
        console.error('[v0] Error creating homepage settings:', error)
        const errorMessage = error instanceof Error ? error.message : String(error)
        return { error: errorMessage }
      }
      console.log('[v0] Homepage settings created successfully')
    }

    console.log('[v0] Revalidating homepage cache')
    try {
      revalidatePath('/')
      console.log('[v0] Homepage cache revalidated')
    } catch (revalidateError) {
      console.error('[v0] Error revalidating:', revalidateError)
      // Don't fail if revalidate has issues, just log it
    }

    console.log('[v0] upsertHomepageSettings completed successfully')
    return { success: true }
  } catch (error) {
    console.error('[v0] Unexpected error in upsertHomepageSettings:', error)
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred'
    return { error: errorMessage }
  }
}

export async function createActivity(formData: FormData) {
  try {
    const supabase = await createAdminClient()

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const date = formData.get('date') as string
    const location = formData.get('location') as string
    const registrationUrl = formData.get('registration_url') as string
    const isFeatured = formData.get('is_featured') === 'true'
    const activityImage = formData.get('activity_image') as File | null

    if (!title || !date) {
      return { error: 'Title and date are required' }
    }

    await addLog({
      level: 'info',
      category: 'activity_create',
      message: `Creating new activity: "${title}"`,
      details: { title, date }
    })

    let imageUrl: string | null = null
    if (activityImage && activityImage.size > 0) {
      try {
        const blob = await put(`activities/${Date.now()}-${sanitizeFilename(activityImage.name)}`, activityImage, {
          access: 'public',
        })
        imageUrl = blob.url
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error)
        await addLog({
          level: 'error',
          category: 'activity_create',
          message: `Failed to upload activity image for "${title}"`,
          details: { error: errorMsg }
        })
        throw error
      }
    }

    const { error } = await supabase.from('activities').insert({
      title,
      description: description || null,
      date,
      location: location || null,
      image_url: imageUrl,
      registration_url: registrationUrl || null,
      is_featured: isFeatured,
    })

    if (error) {
      await addLog({
        level: 'error',
        category: 'activity_create',
        message: `Database error creating activity "${title}": ${error.message}`,
        details: { error: error.message }
      })
      return { error: error.message }
    }

    await addLog({
      level: 'info',
      category: 'activity_create',
      message: `Successfully created activity "${title}"`,
      details: { title, date }
    })

    revalidatePath('/activities')
    return { success: true }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
    await addLog({
      level: 'error',
      category: 'activity_create',
      message: `Unexpected error creating activity: ${errorMessage}`,
      details: { error: errorMessage }
    })
    return { error: errorMessage }
  }
}

export async function updateActivity(id: string, formData: FormData) {
  try {
    const supabase = await createAdminClient()

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const date = formData.get('date') as string
    const location = formData.get('location') as string
    const registrationUrl = formData.get('registration_url') as string
    const isFeatured = formData.get('is_featured') === 'true'
    const activityImage = formData.get('activity_image') as File | null
    const existingImageUrl = formData.get('existing_image_url') as string

    if (!title || !date) {
      return { error: 'Title and date are required' }
    }

    await addLog({
      level: 'info',
      category: 'activity_update',
      message: `Updating activity: "${title}" (ID: ${id})`,
      details: { activityId: id, title, date }
    })

    let imageUrl: string | null = existingImageUrl || null
    if (activityImage && activityImage.size > 0) {
      try {
        const blob = await put(`activities/${Date.now()}-${sanitizeFilename(activityImage.name)}`, activityImage, {
          access: 'public',
        })
        imageUrl = blob.url
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error)
        await addLog({
          level: 'error',
          category: 'activity_update',
          message: `Failed to upload activity image for "${title}"`,
          details: { error: errorMsg, activityId: id }
        })
        throw error
      }
    }

    const { error } = await supabase
      .from('activities')
      .update({
        title,
        description: description || null,
        date,
        location: location || null,
        image_url: imageUrl,
        registration_url: registrationUrl || null,
        is_featured: isFeatured,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)

    if (error) {
      await addLog({
        level: 'error',
        category: 'activity_update',
        message: `Database error updating activity "${title}": ${error.message}`,
        details: { error: error.message, activityId: id }
      })
      return { error: error.message }
    }

    await addLog({
      level: 'info',
      category: 'activity_update',
      message: `Successfully updated activity "${title}"`,
      details: { activityId: id, title }
    })

    revalidatePath('/activities')
    revalidatePath('/admin/activities')
    return { success: true }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
    await addLog({
      level: 'error',
      category: 'activity_update',
      message: `Unexpected error updating activity: ${errorMessage}`,
      details: { error: errorMessage, activityId: id }
    })
    return { error: errorMessage }
  }
}

export async function deleteActivity(id: string) {
  try {
    const supabase = await createAdminClient()

    await addLog({
      level: 'info',
      category: 'activity_delete',
      message: `Deleting activity (ID: ${id})`,
      details: { activityId: id }
    })

    const { error } = await supabase
      .from('activities')
      .delete()
      .eq('id', id)

    if (error) {
      await addLog({
        level: 'error',
        category: 'activity_delete',
        message: `Database error deleting activity: ${error.message}`,
        details: { error: error.message, activityId: id }
      })
      return { error: error.message }
    }

    await addLog({
      level: 'info',
      category: 'activity_delete',
      message: `Successfully deleted activity (ID: ${id})`,
      details: { activityId: id }
    })

    revalidatePath('/activities')
    revalidatePath('/admin/activities')
    return { success: true }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
    await addLog({
      level: 'error',
      category: 'activity_delete',
      message: `Unexpected error deleting activity: ${errorMessage}`,
      details: { error: errorMessage, activityId: id }
    })
    return { error: errorMessage }
  }
}

export async function approvePlaceDraft(id: string) {
  try {
    const supabase = await createAdminClient()

    const draft = await getPlaceDraftById(id)
    if (!draft) return { error: 'Draft not found' }

    const slug = generateSlug(draft.title)

    const research = (draft.research ?? {}) as Record<string, any>
    const ctas = Array.isArray(research.ctas) ? research.ctas : []
    const googleMapsUrl = research.google_maps_url ?? null

    const { error: insertError } = await supabase.from('places').insert({
      title: draft.title,
      subtitle: draft.subtitle,
      body: draft.body,
      category: draft.category,
      slug,
      google_maps_url: googleMapsUrl,
      ctas,
      sidebar_ctas: Array.isArray(research.sidebar_ctas) ? research.sidebar_ctas : [],
      location_label: draft.address,
      tags: draft.tags ?? [],
      price_label: research.price_label ?? null,
    })

    if (insertError) {
      await addLog({
        level: 'error',
        category: 'draft_approve',
        message: `Failed to promote place draft "${draft.title}": ${insertError.message}`,
        details: { draftId: id, error: insertError.message }
      })
      return { error: insertError.message }
    }

    const { error: updateError } = await supabase
      .from('place_drafts')
      .update({ status: 'approved', reviewed_at: new Date().toISOString() })
      .eq('id', id)

    if (updateError) {
      return { error: updateError.message }
    }

    await addLog({
      level: 'info',
      category: 'draft_approve',
      message: `Approved place draft "${draft.title}" and published as place`,
      details: { draftId: id, slug }
    })

    revalidatePath('/admin/drafts')
    revalidatePath('/admin/places')
    revalidatePath('/', 'layout')
    return { success: true }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
    return { error: errorMessage }
  }
}

export async function rejectPlaceDraft(id: string) {
  try {
    const supabase = await createAdminClient()

    const { error } = await supabase
      .from('place_drafts')
      .update({ status: 'rejected', reviewed_at: new Date().toISOString() })
      .eq('id', id)

    if (error) return { error: error.message }

    await addLog({
      level: 'info',
      category: 'draft_reject',
      message: `Rejected place draft (ID: ${id})`,
      details: { draftId: id }
    })

    revalidatePath('/admin/drafts')
    return { success: true }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
    return { error: errorMessage }
  }
}

export async function approveActivityDraft(id: string) {
  try {
    const supabase = await createAdminClient()

    const { data: activity, error: fetchError } = await supabase
      .from('activities')
      .select('title')
      .eq('id', id)
      .single()

    if (fetchError) return { error: fetchError.message }

    const { error } = await supabase
      .from('activities')
      .update({ status: 'active', updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) return { error: error.message }

    await addLog({
      level: 'info',
      category: 'draft_approve',
      message: `Approved activity draft "${activity?.title}"`,
      details: { activityId: id }
    })

    revalidatePath('/admin/drafts')
    revalidatePath('/activities')
    return { success: true }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
    return { error: errorMessage }
  }
}

export async function rejectActivityDraft(id: string) {
  try {
    const supabase = await createAdminClient()

    const { error } = await supabase
      .from('activities')
      .update({ status: 'archived', updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) return { error: error.message }

    await addLog({
      level: 'info',
      category: 'draft_reject',
      message: `Rejected activity draft (ID: ${id})`,
      details: { activityId: id }
    })

    revalidatePath('/admin/drafts')
    return { success: true }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred'
    return { error: errorMessage }
  }
}


// ---------- Highlights ----------

async function readHighlight(formData: FormData, existingImageUrl: string | null) {
  const title = String(formData.get('title') ?? '').trim()
  const type = String(formData.get('type') ?? 'product')
  if (!title) return { error: 'Title is required' as const }
  if (!['product', 'service', 'activity'].includes(type)) return { error: 'Invalid type' as const }

  let imageUrl = existingImageUrl
  const image = formData.get('image') as File | null
  if (image && image.size > 0) {
    const blob = await put(`highlights/${Date.now()}-${sanitizeFilename(image.name)}`, image, { access: 'public' })
    imageUrl = blob.url
  }

  return {
    values: {
      title,
      slug: generateSlug(String(formData.get('slug') || title)),
      type,
      summary: (formData.get('summary') as string) || null,
      body: (formData.get('body') as string) || null,
      image_url: imageUrl,
      price_label: (formData.get('price_label') as string) || null,
      cta_label: (formData.get('cta_label') as string) || null,
      cta_url: (formData.get('cta_url') as string) || null,
      is_affiliate: formData.get('is_affiliate') === 'on',
      is_published: formData.get('is_published') === 'on',
      week_start: (formData.get('week_start') as string) || new Date().toISOString().slice(0, 10),
    },
  }
}

export async function createHighlight(formData: FormData) {
  try {
    const supabase = await createAdminClient()
    const parsed = await readHighlight(formData, null)
    if ('error' in parsed) return { error: parsed.error }
    const { error } = await supabase.from('highlights').insert(parsed.values)
    if (error) return { error: error.message }
    revalidatePath('/', 'layout')
    return { success: true }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'An unexpected error occurred' }
  }
}

export async function updateHighlight(id: string, formData: FormData) {
  try {
    const supabase = await createAdminClient()
    const parsed = await readHighlight(formData, (formData.get('existing_image_url') as string) || null)
    if ('error' in parsed) return { error: parsed.error }
    const { error } = await supabase.from('highlights').update(parsed.values).eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/', 'layout')
    return { success: true }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'An unexpected error occurred' }
  }
}

export async function deleteHighlight(id: string) {
  try {
    const supabase = await createAdminClient()
    const { error } = await supabase.from('highlights').delete().eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/', 'layout')
    return { success: true }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'An unexpected error occurred' }
  }
}

export async function setHighlightPublished(id: string, published: boolean) {
  try {
    const supabase = await createAdminClient()
    const { error } = await supabase.from('highlights').update({ is_published: published }).eq('id', id)
    if (error) return { error: error.message }
    revalidatePath('/', 'layout')
    return { success: true }
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'An unexpected error occurred' }
  }
}
