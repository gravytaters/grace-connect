export interface Profile {
  id: string
  display_name: string
  bio: string | null
  age: number | null
  gender: string | null
  seeking: string[]
  city: string | null
  state: string | null
  latitude: number | null
  longitude: number | null
  denomination: string | null
  church_involvement: 'inactive' | 'occasional' | 'regular' | 'leader' | null
  affirmation_badges: string[]
  theological_prompts: Record<string, string>
  photo_urls: string[]
  is_complete: boolean
  is_visible: boolean
  created_at: string
  updated_at: string
}

export interface Swipe {
  id: string
  swiper_id: string
  swiped_id: string
  direction: 'like' | 'pass' | 'super_like'
  created_at: string
}

export interface Match {
  id: string
  user_a: string
  user_b: string
  matched_at: string
  is_active: boolean
}

export interface Message {
  id: string
  match_id: string
  sender_id: string
  content: string
  read_at: string | null
  created_at: string
}

export interface MatchPreview {
  match_id: string
  user_a: string
  user_b: string
  matched_at: string
  last_message: string | null
  last_message_at: string | null
  last_sender_id: string | null
  unread_count: number
  other_profile?: Profile
}

export interface FilterState {
  minAge: number
  maxAge: number
  denominations: string[]
  requiredBadges: string[]
  churchInvolvement: string[]
}
