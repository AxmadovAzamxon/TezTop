export type Profile = {
  id: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  role: 'user' | 'seller' | 'admin'
  seller_subscription_tier: 'free' | 'pro'
  seller_subscription_expires_at: string | null
  user_subscription_tier: 'free' | 'premium'
  user_subscription_expires_at: string | null
  auto_renew?: boolean | null
  default_card_id?: string | null
  latitude: number | null
  longitude: number | null
  address: string | null
  created_at: string
  updated_at: string
}

export type UserPaymentCard = {
  id: string
  user_id: string
  card_pan_masked: string
  card_holder: string
  card_type: 'uzcard' | 'humo' | 'visa' | 'mastercard' | 'other'
  exp_month: string
  exp_year: string
  card_token: string
  is_default: boolean
  created_at: string
  updated_at: string
}

export type PaymentTransaction = {
  id: string
  user_id: string
  amount: number
  currency: string
  tier: 'pro' | 'premium'
  duration_days: number
  payment_method: 'p2p_card' | 'linked_card' | 'promocode' | 'merchant'
  status: 'pending' | 'pending_verification' | 'completed' | 'failed' | 'cancelled' | 'rejected'
  card_id?: string | null
  reference_code: string
  metadata?: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

export type PlatformPaymentSettings = {
  id: string
  payment_mode: 'p2p' | 'merchant'
  p2p_card_number: string
  p2p_card_holder: string
  p2p_card_bank: string
  merchant_provider: 'payme' | 'click' | 'uzum' | 'octo'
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
  tags: string[]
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
