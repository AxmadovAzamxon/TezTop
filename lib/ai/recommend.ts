import type { Product, Review } from '@/types/database'
import { calculateAIScore, getScoreLabel } from './score'

export interface AIRecommendation {
  product: Product
  score: number
  explanation: string
  reasons: string[]
}

export function generateRecommendations(
  products: (Product & { reviews: Review[] })[],
  userBudget?: number
): AIRecommendation[] {
  if (products.length === 0) return []

  // Find max price for normalization
  const maxPrice = Math.max(...products.map(p => p.price))

  // Calculate AI scores
  const scored = products.map(product => {
    const scoreBreakdown = calculateAIScore(product, product.reviews, [], maxPrice)
    
    // Budget bonus: if product is within budget, bonus points
    let budgetBonus = 0
    if (userBudget && product.price <= userBudget) {
      budgetBonus = 5
    }

    const finalScore = Math.min(100, scoreBreakdown.total + budgetBonus)
    const reasons: string[] = []

    // Generate reasons
    if (scoreBreakdown.price >= 20) {
      reasons.push('Narxi raqobatbardosh')
    }
    if (scoreBreakdown.discount >= 10) {
      reasons.push(`${product.discount_percent}% chegirma mavjud`)
    }
    if (scoreBreakdown.rating >= 20) {
      const avgRating = product.reviews.length > 0
        ? (product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length).toFixed(1)
        : '0'
      reasons.push(`Reyting: ${avgRating}/5`)
    }
    if (scoreBreakdown.warranty > 0) {
      reasons.push(`Kafolat: ${product.warranty}`)
    }
    if (product.brand) {
      reasons.push(`Brend: ${product.brand}`)
    }
    if (product.reviews.length >= 5) {
      reasons.push(`${product.reviews.length} ta sharh`)
    }
    if (userBudget && product.price <= userBudget) {
      reasons.push('Byudjetingizga mos')
    }

    const label = getScoreLabel(finalScore)
    const explanation = `Siz uchun ${label.toLowerCase()} tanlov — ${product.name}. ${reasons.slice(0, 3).join(', ')}.`

    return {
      product,
      score: finalScore,
      explanation,
      reasons,
    }
  })

  // Sort by score descending
  return scored.sort((a, b) => b.score - a.score)
}

export function generateTopRecommendationText(rec: AIRecommendation): string {
  return `Siz uchun eng yaxshi tanlov — ${rec.product.name}. Sababi: ${rec.reasons.slice(0, 3).join(', ')}. AI ball: ${rec.score}/100.`
}
