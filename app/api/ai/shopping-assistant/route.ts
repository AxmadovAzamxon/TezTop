import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Avtorizatsiyadan o'tmagansiz" }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()

    const isPro = profile?.user_subscription_tier === 'premium' && 
      profile?.user_subscription_expires_at && 
      new Date(profile.user_subscription_expires_at) > new Date()

    if (!isPro) {
      return NextResponse.json({ error: "Ushbu xizmat faqat TEZTOP Premium foydalanuvchilari uchun" }, { status: 403 })
    }

    const { message, chatHistory } = await req.json()
    if (!message) {
      return NextResponse.json({ error: "Xabar kiritilmadi" }, { status: 400 })
    }

    // Fetch top products to feed to Gemini
    const { data: products } = await supabase
      .from('products')
      .select('id, name, description, price, discount_percent, brand, stock_quantity, store:stores(name, address, latitude, longitude), images:product_images(image_url)')
      .eq('is_available', true)
      .limit(200)

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json({
        reply: "AI xarid yordamchisi sozlanmoqda. Iltimos, birozdan so'ng qayta urinib ko'ring.",
        recommendedProducts: []
      })
    }

    const prompt = `Siz TEZTOP platformasining Professional Shaxsiy AI Xarid Yordamchisisiz (AI Shopping Assistant).
Siz xaridor bilan do'stona, tushunarli va professional o'zbek tilida muloqot qilasiz.

Foydalanuvchi so'rovi: "${message.replace(/[{}[\]"'`\\]/g, '').substring(0, 300)}"

Mavjud platformadagi mahsulotlar:
${JSON.stringify((products || []).slice(0, 200), null, 2)}

Vazifangiz:
1. Foydalanuvchining ehtiyoji, budjeti yoki qiziqishiga mos eng yaxshi tovarlarni tanlang.
2. Nima uchun shu tovarlar tanlanganini (narxi qulayligi, sifati, brendi, do'koni) tushuntirib bering.
3. Agar mos mahsulot topilsa, uning ID sini "recommendedProductIds" ro'yxatida qaytaring.

Javobingizni FAQAT quyidagi JSON formatida bering:
{
  "reply": "O'zbek tilidagi tushuntirish va tavsiya matni",
  "recommendedProductIds": ["product_id_1", "product_id_2"]
}`

    const modelName = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite'
    let geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            responseMimeType: 'application/json',
          },
        }),
      }
    )

    if (!geminiRes.ok) {
      geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.3,
              responseMimeType: 'application/json',
            },
          }),
        }
      )
    }

    if (!geminiRes.ok) {
      throw new Error(`Gemini API error: ${geminiRes.statusText}`)
    }

    const data = await geminiRes.json()
    const textResult = data.candidates?.[0]?.content?.parts?.[0]?.text
    let parsed: { reply: string; recommendedProductIds: string[] } = { reply: "Tavsiyalar tayyorlandi.", recommendedProductIds: [] }

    if (textResult) {
      try {
        const json = JSON.parse(textResult)
        parsed = {
          reply: json.reply || textResult,
          recommendedProductIds: Array.isArray(json.recommendedProductIds) ? json.recommendedProductIds : []
        }
      } catch (e) {
        parsed.reply = textResult
      }
    }

    const matchedProducts = (products || []).filter(p => 
      parsed.recommendedProductIds.includes(p.id)
    )

    const finalRecommendations = matchedProducts.length > 0 ? matchedProducts : (products || []).slice(0, 3)

    // Increment search count for recommended products in background
    if (finalRecommendations.length > 0) {
      Promise.all(finalRecommendations.map(p => 
        supabase.rpc('increment_product_searches', { product_uuid: p.id })
      )).catch(console.error)
    }

    return NextResponse.json({
      reply: parsed.reply,
      recommendedProducts: finalRecommendations
    })
  } catch (err: any) {
    console.error('Shopping AI Assistant error:', err)
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 })
  }
}
