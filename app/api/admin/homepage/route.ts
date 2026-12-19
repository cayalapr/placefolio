import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'
import { put } from '@vercel/blob'

function sanitizeFilename(filename: string): string {
  return filename
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    
    const supabase = await createAdminClient()

    const heroTitle = formData.get('hero_title') as string
    const heroSubtitle = formData.get('hero_subtitle') as string
    const heroImage = formData.get('hero_image') as File | null
    const existingImageUrl = formData.get('existing_image_url') as string
    const featuredPlaceIdsJson = formData.get('featured_place_ids') as string

    let heroImageUrl: string | null = existingImageUrl || null

    if (heroImage && heroImage.size > 0) {
      try {
        const sanitized = sanitizeFilename(heroImage.name)
        const blob = await put(`homepage/${Date.now()}-${sanitized}`, heroImage, {
          access: 'public',
        })
        heroImageUrl = blob.url
      } catch (uploadError) {
        const errorMessage = uploadError instanceof Error ? uploadError.message : 'Unknown error'
        return NextResponse.json({ error: `Failed to upload image: ${errorMessage}` }, { status: 500 })
      }
    }

    let featuredPlaceIds: string[] = []
    try {
      featuredPlaceIds = featuredPlaceIdsJson ? JSON.parse(featuredPlaceIdsJson) : []
    } catch {
      featuredPlaceIds = []
    }

    // Check if homepage_settings exists
    const { data: existing, error: checkError } = await supabase
      .from('homepage_settings')
      .select('id')
      .limit(1)
      .single()

    if (checkError && checkError.code !== 'PGRST116') {
      return NextResponse.json({ error: checkError.message }, { status: 500 })
    }

    if (existing) {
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
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
    } else {
      const { error } = await supabase.from('homepage_settings').insert({
        hero_title: heroTitle,
        hero_subtitle: heroSubtitle || null,
        hero_image_url: heroImageUrl,
        featured_place_ids: featuredPlaceIds,
      })

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
      }
    }

    try {
      revalidatePath('/')
    } catch {
      // Ignore revalidate errors
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[v0] API: Unexpected error:', error)
    const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred'
    return NextResponse.json({ error: errorMessage }, { status: 500 })
  }
}
