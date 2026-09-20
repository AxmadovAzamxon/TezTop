import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { productId } = await req.json()

    if (!productId) {
      return NextResponse.json({ error: "productId kiritilmadi" }, { status: 400 })
    }

    const { error } = await supabase.rpc('increment_product_search', { product_id: productId })
    if (error) {
      console.error('Tracking Error:', error)
      return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
    }
    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 })
  }
}
