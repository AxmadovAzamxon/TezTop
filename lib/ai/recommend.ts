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

    // Generate reasons based on the new pillars
    if (scoreBreakdown.narx >= 15) {
      reasons.push('Narxi va qiymati juda yaxshi')
    }
    if (product.discount_percent > 0) {
      reasons.push(`${product.discount_percent}% chegirma mavjud`)
    }
    if (scoreBreakdown.reyting >= 15) {
      const avgRating = product.reviews.length > 0
        ? (product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length).toFixed(1)
        : '0'
      reasons.push(`Yuqori reyting: ${avgRating}/5`)
    }
    if (product.warranty) {
      reasons.push(`Kafolat: ${product.warranty}`)
    }
    if (scoreBreakdown.mahsulot >= 15) {
      reasons.push(`Mahsulot haqida to'liq ma'lumot berilgan`)
    }
    if (scoreBreakdown.sifat >= 15) {
      reasons.push(`Holati va sifati yuqori baholangan`)
    }
    if (scoreBreakdown.masofa >= 15) {
      reasons.push(`Sizga juda yaqin`)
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
