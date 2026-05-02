import { createClient } from '@/lib/supabase/server'
import type { Place, AboutMe, Activity, PlaceDraft, DraftStatus } from '@/lib/types'

export async function getAllPlaces(): Promise<Place[]> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('places')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('[AdminData] Error fetching places:', error)
      return []
    }

    return data as Place[]
  } catch (err) {
    console.error('[AdminData] Unexpected error in getAllPlaces:', err)
    return []
  }
}

export async function getPlaceById(id: string): Promise<Place | null> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('places')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('[AdminData] Error fetching place:', error)
      return null
    }

    return data as Place
  } catch (err) {
    console.error('[AdminData] Unexpected error in getPlaceById:', err)
    return null
  }
}

export async function getAboutMeAdmin(): Promise<AboutMe | null> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('about_me')
      .select('*')
      .limit(1)
      .single()

    if (error && error.code !== 'PGRST116') {
      console.error('[AdminData] Error fetching about me:', error)
      return null
    }

    return data as AboutMe | null
  } catch (err) {
    console.error('[AdminData] Unexpected error in getAboutMeAdmin:', err)
    return null
  }
}

export async function getAllActivities(): Promise<Activity[]> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .order('date', { ascending: true })

    if (error) {
      console.error('[AdminData] Error fetching activities:', error)
      return []
    }

    return data as Activity[]
  } catch (err) {
    console.error('[AdminData] Unexpected error in getAllActivities:', err)
    return []
  }
}

export async function getActivityById(id: string): Promise<Activity | null> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('[AdminData] Error fetching activity:', error)
      return null
    }

    return data as Activity
  } catch (err) {
    console.error('[AdminData] Unexpected error in getActivityById:', err)
    return null
  }
}

export async function getAllPlaceDrafts(status?: DraftStatus): Promise<PlaceDraft[]> {
  try {
    const supabase = await createClient()

    let query = supabase
      .from('place_drafts')
      .select('*')
      .order('created_at', { ascending: false })

    if (status) {
      query = query.eq('status', status)
    }

    const { data, error } = await query

    if (error) {
      console.error('[AdminData] Error fetching place drafts:', error)
      return []
    }

    return data as PlaceDraft[]
  } catch (err) {
    console.error('[AdminData] Unexpected error in getAllPlaceDrafts:', err)
    return []
  }
}

export async function getPlaceDraftById(id: string): Promise<PlaceDraft | null> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('place_drafts')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('[AdminData] Error fetching place draft:', error)
      return null
    }

    return data as PlaceDraft
  } catch (err) {
    console.error('[AdminData] Unexpected error in getPlaceDraftById:', err)
    return null
  }
}

export async function getAllDraftActivities(): Promise<Activity[]> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .eq('status', 'draft')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('[AdminData] Error fetching draft activities:', error)
      return []
    }

    return data as Activity[]
  } catch (err) {
    console.error('[AdminData] Unexpected error in getAllDraftActivities:', err)
    return []
  }
}

export async function getPendingDraftsCount(): Promise<number> {
  try {
    const supabase = await createClient()

    const [placeDrafts, draftActivities] = await Promise.all([
      supabase.from('place_drafts').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
      supabase.from('activities').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
    ])

    return (placeDrafts.count ?? 0) + (draftActivities.count ?? 0)
  } catch (err) {
    console.error('[AdminData] Unexpected error in getPendingDraftsCount:', err)
    return 0
  }
}
