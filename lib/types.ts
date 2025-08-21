export interface Itinerary {
  id: string
  title: string
  start_date: string
  end_date: string
  edit_password: string
  description?: string
  created_at: string
  updated_at: string
}

export interface ScheduleItem {
  id: string
  itinerary_id: string
  date: string
  time?: string
  title: string
  content?: string
  image_url?: string
  external_url?: string
  map_url?: string
  created_at: string
  updated_at: string
}
