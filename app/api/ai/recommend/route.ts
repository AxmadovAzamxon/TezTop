import { type NextRequest, NextResponse } from 'next/server'
import { askGeminiForRecommendations } from '@/lib/ai/gemini'

export async function POST(req: NextRequest) {
  try {
    const { query, products } = await req.json()
    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 })
    }

    if (!products || products.length === 0) {
      return NextResponse.json({
        topProductId: null,
        aiReasoning: "Afsuski, so'rovingizga mos mahsulot topilmadi.",
        scoreMap: {},
      })
    }

    // Limit to top 15 products for AI processing to avoid token limits
    const result = await askGeminiForRecommendations(query, products.slice(0, 15))
    return NextResponse.json(result)
  } catch (err) {
    console.error('API route AI error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
