import type { Product, Review } from '@/types/database'

export interface AIScoreBreakdown {
  total: number
  mahsulot: number // Product info quality (max 20)
  narx: number // Price & value (max 20)
  sifat: number // Condition & Warranty (max 20)
  reyting: number // Rating & Reviews (max 20)
  masofa: number // Distance (max 20)
}

export function calculateAIScore(
  product: Product,
  reviews: Review[],
  storeReviews: any[] = [],
  maxPriceInCategory: number = 10000000,
  distanceKm?: number | null
): AIScoreBreakdown {
  const breakdown: AIScoreBreakdown = {
    total: 0,
    mahsulot: 0,
    narx: 0,
    sifat: 0,
    reyting: 0,
    masofa: 0,
  }

  // 1. Mahsulot (Product Completeness) - max 20
  if (product.description && product.description.length > 50) breakdown.mahsulot += 10
  else if (product.description && product.description.length > 10) breakdown.mahsulot += 5
  if (product.specifications && Object.keys(product.specifications).length > 0) breakdown.mahsulot += 5
  if (product.brand || product.model) breakdown.mahsulot += 5

  // 2. Narx (Price competitiveness & Discount) - max 20
  const priceRatio = Math.min(product.price / Math.max(1, maxPriceInCategory), 1)
  const priceScore = Math.round(Math.max(0, 15 - priceRatio * 15))
  const discountScore = Math.min(5, Math.round((product.discount_percent || 0) / 4))
  breakdown.narx = priceScore + discountScore

  // 3. Sifat (Quality, Condition, Warranty, Stock) - max 20
  if (product.condition === 'new') breakdown.sifat += 8
  else if (product.condition === 'refurbished') breakdown.sifat += 4
  else breakdown.sifat += 1

  if (product.warranty) breakdown.sifat += 5
  if (product.is_available && product.stock_count > 0) breakdown.sifat += 7
  else if (product.is_available) breakdown.sifat += 2

  // 4. Reyting (Product Rating, Review Count, Views) - max 20
  const avgRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0
  const ratingScore = Math.round((avgRating / 5) * 10)
  const reviewCountScore = Math.min(5, reviews.length)
  const popularityScore = Math.min(5, Math.round((product.views_count || 0) / 10))
  breakdown.reyting = ratingScore + reviewCountScore + popularityScore

  // 5. Masofa (Distance) - max 20
  if (distanceKm !== undefined && distanceKm !== null) {
    if (distanceKm <= 2) breakdown.masofa = 20
    else if (distanceKm <= 5) breakdown.masofa = 15
    else if (distanceKm <= 10) breakdown.masofa = 10
    else if (distanceKm <= 20) breakdown.masofa = 5
    else breakdown.masofa = 2
  } else {
    // Default if no distance
    breakdown.masofa = 10
  }

  // Limit each to 20 just in case
  breakdown.mahsulot = Math.min(20, breakdown.mahsulot)
  breakdown.narx = Math.min(20, breakdown.narx)
  breakdown.sifat = Math.min(20, breakdown.sifat)
  breakdown.reyting = Math.min(20, breakdown.reyting)
  breakdown.masofa = Math.min(20, breakdown.masofa)

  breakdown.total = breakdown.mahsulot + breakdown.narx + breakdown.sifat + breakdown.reyting + breakdown.masofa

  return breakdown
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-500'
  if (score >= 60) return 'text-blue-500'
  if (score >= 40) return 'text-yellow-500'
  return 'text-gray-500'
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return 'Ajoyib'
  if (score >= 60) return 'Yaxshi'
  if (score >= 40) return 'O\'rtacha'
  return 'Tavsiya etilmaydi'
}
