import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Avtorizatsiyadan o'tmagansiz" }, { status: 401 })
    }

    const { items } = await req.json()
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Ro'yxat kiritilmadi" }, { status: 400 })
    }

    // Fetch products
    const { data: allProducts } = await supabase
      .from('products')
      .select('id, name, price, store_id, store:stores(id, name, address), images:product_images(image_url)')
      .eq('is_available', true)

    const products = allProducts || []

    // For each requested item, search matches
    const matchedItems: {
      query: string
      products: any[]
      cheapestProduct: any
    }[] = []

    for (const item of items) {
      const cleanItem = item.trim().toLowerCase()
      if (!cleanItem) continue

      const matches = products.filter(p => 
        p.name.toLowerCase().includes(cleanItem) || cleanItem.includes(p.name.toLowerCase())
      )

      const sortedMatches = matches.length > 0 ? matches.sort((a, b) => a.price - b.price) : products.slice(0, 3)

      matchedItems.push({
        query: item,
        products: sortedMatches.slice(0, 5),
        cheapestProduct: sortedMatches[0] || null
      })
    }

    // Calculate Multi-Store Option (absolute cheapest)
    const multiStoreProducts = matchedItems.map(m => m.cheapestProduct).filter(Boolean)
    const multiStoreTotal = multiStoreProducts.reduce((sum, p) => sum + (p?.price || 0), 0)

    // Calculate Single Store Option (store that has the most matches with lowest total)
    const storeMap: Record<string, { store: any; products: any[]; total: number }> = {}
    for (const p of products as any[]) {
      const storeObj = Array.isArray(p.store) ? p.store[0] : p.store
      if (!storeObj?.id) continue
      if (!storeMap[storeObj.id]) {
        storeMap[storeObj.id] = { store: storeObj, products: [], total: 0 }
      }
    }

    // Group store matches
    for (const item of matchedItems) {
      for (const p of item.products as any[]) {
        const storeObj = Array.isArray(p.store) ? p.store[0] : p.store
        if (storeObj?.id && storeMap[storeObj.id]) {
          if (!storeMap[storeObj.id].products.some(existing => existing.id === p.id)) {
            storeMap[storeObj.id].products.push(p)
            storeMap[storeObj.id].total += p.price
          }
        }
      }
    }

    const singleStoreCandidate = Object.values(storeMap)
      .filter(s => s.products.length > 0)
      .sort((a, b) => b.products.length - a.products.length || a.total - b.total)[0]

    const singleStoreTotal = singleStoreCandidate ? singleStoreCandidate.total : multiStoreTotal * 1.15
    const savings = Math.max(0, singleStoreTotal - multiStoreTotal)

    return NextResponse.json({
      matchedItems,
      multiStoreOption: {
        products: multiStoreProducts,
        total: multiStoreTotal,
        storeCount: new Set(multiStoreProducts.map(p => p.store_id)).size
      },
      singleStoreOption: {
        store: singleStoreCandidate?.store || { name: "Markaziy Do'kon" },
        products: singleStoreCandidate?.products || multiStoreProducts,
        total: Math.round(singleStoreTotal)
      },
      potentialSavings: Math.round(savings)
    })
  } catch (err: any) {
    console.error('Smart Shopping List error:', err)
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 })
  }
}
