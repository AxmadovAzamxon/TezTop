import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Avtorizatsiyadan o'tmagansiz" }, { status: 401 })
    }

    // Verify seller and Pro subscription
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()

    const isPro = profile?.seller_subscription_tier === 'pro' && 
      profile?.seller_subscription_expires_at && 
      new Date(profile.seller_subscription_expires_at) > new Date()

    if (!isPro) {
      return NextResponse.json({ error: "Ushbu xizmat faqat Business Pro foydalanuvchilari uchun" }, { status: 403 })
    }

    const { message, storeData } = await req.json()
    if (!message) {
      return NextResponse.json({ error: "Xabar kiritilmadi" }, { status: 400 })
    }

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ 
        reply: "AI xizmati hozirda sozlanmoqda. Iltimos, keyinroq qayta urinib ko'ring." 
      })
    }

    const prompt = `Siz TEZTOP platformasining Professional AI Biznes Maslahatchisisiz (Business AI Assistant).
Siz sotuvchiga uning do'koni ma'lumotlari asosida to'g'ri, professional, tushunarli va aniq tavsiyalar berasiz.

Sotuvchi do'koni haqida ma'lumotlar:
- Do'kon nomi: ${storeData?.storeName || "Noma'lum"}
- Jami mahsulotlar soni: ${storeData?.totalProducts || 0}
- Do'kondagi mahsulotlar:
${JSON.stringify(storeData?.products?.slice(0, 200) || [], null, 2)}
- Bozor tahlili va raqobatchilar narxlari:
${JSON.stringify(storeData?.marketComparison?.slice(0, 50) || [], null, 2)}

Sotuvchining savoli: "${message.replace(/[{}[\]"'`\\]/g, '').substring(0, 300)}"

Ko'rsatmalar:
1. Javobingizni samimiy, professional va aniq o'zbek tilida yozing.
2. Aniq raqamlar, mahsulot nomlari va narxlarni tilga oling.
3. Kerak bo'lsa, narxni tushirish/oshirish, yangi tovar kiritish yoki e'tiborni qaratish kerak bo'lgan sohalarni aniq ko'rsating.
4. Javobingiz ixcham va 2-4 ta xatboshidan oshmasin.`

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
            maxOutputTokens: 800,
          },
        }),
      }
    )

    if (!geminiRes.ok) {
      // Fallback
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
              maxOutputTokens: 800,
            },
          }),
        }
      )
    }

    if (!geminiRes.ok) {
      throw new Error(`Gemini API error: ${geminiRes.statusText}`)
    }

    const data = await geminiRes.json()
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Ma'lumotlarni tahlil qilishda xatolik yuz berdi."

    return NextResponse.json({ reply })
  } catch (err: any) {
    console.error('Business AI Assistant error:', err)
    return NextResponse.json({ error: 'Server xatosi' }, { status: 500 })
  }
}
