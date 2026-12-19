import { createClient } from '@/lib/supabase/server'
import type { Place, PlaceCategory, AboutMe, HomepageSettings, Activity, Highlight } from '@/lib/types'

export async function getPlaces(category?: PlaceCategory): Promise<Place[]> {
  const supabase = await createClient()
  
  let query = supabase
    .from('places')
    .select('*')
    .order('created_at', { ascending: false })
  
  if (category) {
    query = query.eq('category', category)
  }
  
  const { data, error } = await query
  
  if (error) {
    console.error('Error fetching places:', error)
    return []
  }
  
  return data as Place[]
}

export async function getPlaceBySlug(slug: string, category: PlaceCategory): Promise<Place | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('places')
    .select('*')
    .eq('slug', slug)
    .eq('category', category)
    .single()
  
  if (error) {
    console.error('Error fetching place:', error)
    return null
  }
  
  return data as Place
}

export async function getRecentPlaces(limit: number = 6): Promise<Place[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('places')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  
  if (error) {
    console.error('Error fetching recent places:', error)
    return []
  }
  
  return data as Place[]
}

export async function getAboutMe(): Promise<AboutMe | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('about_me')
    .select('*')
    .limit(1)
    .single()
  
  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching about me:', error)
    return null
  }
  
  return data as AboutMe | null
}

export async function getHomepageSettings(): Promise<HomepageSettings | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('homepage_settings')
    .select('*')
    .limit(1)
    .single()
  
  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching homepage settings:', error)
    return null
  }
  
  return data as HomepageSettings | null
}

export async function getPublicActivities(): Promise<Activity[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .eq('status', 'active')
    .order('date', { ascending: true })

  if (error) {
    console.error('Error fetching activities:', error)
    return []
  }

  return data as Activity[]
}

export async function getFeaturedPlaces(placeIds: string[]): Promise<Place[]> {
  if (!placeIds || placeIds.length === 0) return []
  
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('places')
    .select('*')
    .in('id', placeIds)
  
  if (error) {
    console.error('Error fetching featured places:', error)
    return []
  }
  
  // Maintain the order from placeIds
  const placeMap = new Map(data.map((place: Place) => [place.id, place]))
  return placeIds.map(id => placeMap.get(id)).filter(Boolean) as Place[]
}

export async function getPublishedHighlights(): Promise<Highlight[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('highlights')
    .select('*')
    .eq('is_published', true)
    .order('week_start', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching highlights:', error)
    return []
  }

  return data as Highlight[]
}

export async function getHighlightBySlug(slug: string): Promise<Highlight | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('highlights')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .single()

  if (error) {
    if (error.code !== 'PGRST116') console.error('Error fetching highlight:', error)
    return null
  }

  return data as Highlight
}

export async function getRelatedPlaces(place: Place, limit = 3): Promise<Place[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('places')
    .select('*')
    .eq('category', place.category)
    .neq('id', place.id)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching related places:', error)
    return []
  }

  return data as Place[]
}
