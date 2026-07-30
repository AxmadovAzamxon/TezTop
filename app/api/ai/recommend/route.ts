import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { askGeminiForRecommendations } from '@/lib/ai/gemini'

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json()
    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 })
    }

    const supabase = await createClient()

    // Search matching products
    const { data: products } = await supabase
      .from('products')
      .select('*, store:stores(name), reviews:reviews(*)')
      .eq('is_available', true)
      .ilike('name', `%${query}%`)
      .limit(10)

    if (!products || products.length === 0) {
      return NextResponse.json({
        topProductId: null,
        aiReasoning: "Afsuski, so'rovingizga mos mahsulot topilmadi.",
        scoreMap: {},
      })
    }

    const result = await askGeminiForRecommendations(query, products)
    return NextResponse.json(result)
  } catch (err) {
    console.error('API route AI error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
