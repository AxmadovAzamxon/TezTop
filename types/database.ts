export type Profile = {
  id: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  role: 'user' | 'seller'
  subscription_tier: 'free' | 'pro'
  subscription_expires_at: string | null
  latitude: number | null
  longitude: number | null
  address: string | null
  created_at: string
  updated_at: string
}

export type Store = {
  id: string
  seller_id: string
  name: string
  description: string | null
  logo_url: string | null
  phone: string | null
  working_hours: Record<string, string> | null
  latitude: number | null
  longitude: number | null
  address: string | null
  delivery_available: boolean
  is_verified: boolean
  created_at: string
  updated_at: string
}

export type Category = {
  id: string
  name: string
  name_uz: string | null
  slug: string
  icon: string | null
  parent_id: string | null
  created_at: string
}

export type Product = {
  id: string
  store_id: string
  category_id: string | null
  name: string
  description: string | null
  brand: string | null
  model: string | null
  price: number
  discount_percent: number
  stock_count: number
  condition: 'new' | 'used' | 'refurbished'
  warranty: string | null
  barcode: string | null
  specifications: Record<string, string> | null
  is_available: boolean
  views_count: number
  search_count: number
  ai_recommendation_count: number
  created_at: string
  updated_at: string
}

export type ProductImage = {
  id: string
  product_id: string
  image_url: string
  is_primary: boolean
  sort_order: number
  created_at: string
}

export type Review = {
  id: string
  product_id: string
  user_id: string
  rating: number
  comment: string | null
  created_at: string
}

export type StoreReview = {
  id: string
  store_id: string
  user_id: string
  rating: number
  comment: string | null
  created_at: string
}

export type Favorite = {
  id: string
  user_id: string
  product_id: string
  created_at: string
}

export type SearchHistory = {
  id: string
  user_id: string
  query: string
  filters: Record<string, unknown> | null
  created_at: string
}

export type StoreBranch = {
  id: string
  store_id: string
  name: string
  address: string | null
  latitude: number | null
  longitude: number | null
  phone: string | null
  working_hours: Record<string, string> | null
  created_at: string
}

// Extended types with relations
export type ProductWithDetails = Product & {
  store: Store
  category: Category | null
  images: ProductImage[]
  reviews: Review[]
  avg_rating: number
  review_count: number
  ai_score: number
}

export type StoreWithProducts = Store & {
  products: Product[]
  seller: Profile
}

export type Claims = {
  sub: string
  email?: string
  [key: string]: unknown
}
