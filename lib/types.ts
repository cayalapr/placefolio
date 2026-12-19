export type PlaceCategory = 'places' | 'food' | 'drinks'

export interface CallToAction {
  label: string
  url: string
}

export interface SidebarCTA {
  title: string
  description?: string
  buttonLabel: string
  buttonUrl: string
  imageUrl?: string
  isAffiliate?: boolean
  outline?: boolean
}

export interface GoogleMapConfig {
  enabled: boolean
  embedUrl: string
}

export interface Place {
  id: string
  slug: string
  category: PlaceCategory
  title: string
  subtitle: string | null
  body: string | null
  header_image_url: string | null
  google_maps_url: string | null
  ctas: CallToAction[]
  sidebar_ctas: SidebarCTA[]
  google_map_config: GoogleMapConfig | null
  location_label?: string | null
  tags?: string[] | null
  price_label?: string | null
  created_at: string
  updated_at: string
}

export type HighlightType = 'product' | 'service' | 'activity'

export interface Highlight {
  id: string
  title: string
  slug: string
  type: HighlightType
  summary: string | null
  body: string | null
  image_url: string | null
  price_label: string | null
  cta_label: string | null
  cta_url: string | null
  is_affiliate: boolean
  week_start: string
  is_published: boolean
  created_at: string
}

export const highlightTypeLabels: Record<HighlightType, string> = {
  product: 'Product',
  service: 'Service',
  activity: 'Activity',
}

export interface Activity {
  id: string
  title: string
  description: string | null
  date: string
  location: string | null
  image_url: string | null
  registration_url: string | null
  is_featured: boolean
  status: 'draft' | 'active' | 'archived'
  created_at: string
  updated_at: string
}

export type DraftStatus = 'draft' | 'approved' | 'rejected'

export interface PlaceDraft {
  id: string
  title: string
  subtitle: string | null
  body: string | null
  category: PlaceCategory
  place_name: string | null
  address: string | null
  tags: string[] | null
  status: DraftStatus
  research: Record<string, unknown> | null
  created_at: string
  reviewed_at: string | null
}

export interface AboutMe {
  id: string
  title: string
  subtitle: string | null
  body: string | null
  profile_image_url: string | null
  updated_at: string
}

export const categoryLabels: Record<PlaceCategory, string> = {
  places: 'Places',
  food: 'Food',
  drinks: 'Drinks',
}

export const categoryDescriptions: Record<PlaceCategory, string> = {
  places: 'Experiences and locations worth visiting',
  food: 'Restaurants and places to eat',
  drinks: 'Bars and places to drink',
}

export interface HomepageSettings {
  id: string
  hero_title: string
  hero_subtitle: string | null
  hero_image_url: string | null
  featured_place_ids: string[]
  featured_highlight_ids?: string[] | null
  updated_at: string
}
