import type { Product, Review } from '@/types/database'

export interface AIScoreBreakdown {
  total: number
  price: number
  discount: number
  rating: number
  reviews: number
  warranty: number
  availability: number
  brand: number
  storeRating: number
}

export function calculateAIScore(
  product: Product,
  reviews: Review[],
  storeReviews: any[] = [],
  maxPriceInCategory: number = 10000000
): AIScoreBreakdown {
  const breakdown: AIScoreBreakdown = {
    total: 0,
    price: 0,
    discount: 0,
    rating: 0,
    reviews: 0,
    warranty: 0,
    availability: 0,
    brand: 0,
    storeRating: 0,
  }

  // Price competitiveness (max 20 points)
  const priceRatio = 1 - Math.min(product.price / maxPriceInCategory, 1)
  breakdown.price = Math.round(priceRatio * 20)

  // Discount bonus (max 10 points)
  breakdown.discount = Math.round((product.discount_percent / 100) * 10)

  // Rating (max 20 points)
  const avgRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0
  breakdown.rating = Math.round((avgRating / 5) * 20)

  // Review count trust (max 10 points)
  breakdown.reviews = Math.min(10, reviews.length)

  // Warranty (max 5 points)
  breakdown.warranty = product.warranty ? 5 : 0

  // Availability (max 10 points)
  if (product.is_available && product.stock_count > 0) {
    breakdown.availability = 10
  } else if (product.is_available) {
    breakdown.availability = 5
  }

  // Brand bonus (max 5 points)
  breakdown.brand = product.brand ? 5 : 0

  // Store Rating bonus (max 20 points)
  const avgStoreRating = storeReviews.length > 0
    ? storeReviews.reduce((sum, r) => sum + r.rating, 0) / storeReviews.length
    : 0
  breakdown.storeRating = Math.round((avgStoreRating / 5) * 20)

  // Calculate total
  breakdown.total = Math.min(
    100,
    Math.max(
      0,
      breakdown.price +
      breakdown.discount +
      breakdown.rating +
      breakdown.reviews +
      breakdown.warranty +
      breakdown.availability +
      breakdown.brand +
      breakdown.storeRating
    )
  )

  return breakdown
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Ajoyib'
  if (score >= 75) return 'Juda yaxshi'
  if (score >= 60) return 'Yaxshi'
  if (score >= 40) return "O'rtacha"
  return 'Past'
}

export function getScoreColor(score: number): string {
  if (score >= 90) return '#22C55E'
  if (score >= 75) return '#7342E2'
  if (score >= 60) return '#3B82F6'
  if (score >= 40) return '#F59E0B'
  return '#EF4444'
}
