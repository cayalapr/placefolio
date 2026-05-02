import { createClient } from '@/lib/supabase/server'
import type { Place, AboutMe, Activity } from '@/lib/types'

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
