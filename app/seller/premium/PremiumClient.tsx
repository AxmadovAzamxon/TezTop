'use client'

import { useState } from 'react'
import { 
  TrendingUp, 
  BarChart3, 
  Bot, 
  Search, 
  Lock, 
  DollarSign, 
  AlertCircle, 
  Lightbulb, 
  Send, 
  CheckCircle2, 
  ArrowUpRight, 
  ArrowDownRight, 
  Store, 
  Sparkles,
  ShoppingBag,
  Eye,
  SlidersHorizontal,
  ChevronRight
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'react-hot-toast'
import { saveChatHistory } from '@/app/actions/premiumFeatures'

interface PremiumClientProps {
  profile: any
  store: any
  myProducts: any[]
  competitorProducts: any[]
  trendingMarket: any[]
  initialChatHistory: any[]
}

export default function PremiumClient({ 
  profile, 
  store, 
  myProducts, 
  competitorProducts, 
  trendingMarket,
  initialChatHistory
}: PremiumClientProps) {
  const [activeTab, setActiveTab] = useState<'analytics' | 'pricing' | 'assistant' | 'insights'>('analytics')
  
  // AI Assistant Chat state
  const [chatMessage, setChatMessage] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const defaultHistory = [
    {
      role: 'ai',
      content: `Assalomu alaykum, "${store?.name || 'Do\'koningiz'}" do'koni ma'lumotlari tahlil qilindi. Mahsulotlaringiz, narxlaringiz va raqobatchilar bo'yicha qanday savolingiz bor?`
    }
  ]
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai', content: string }[]>(
    initialChatHistory.length > 0 ? initialChatHistory : defaultHistory
  )

  const hasProTier = profile?.seller_subscription_tier === 'pro'
    && profile?.seller_subscription_expires_at
    && new Date(profile.seller_subscription_expires_at) > new Date()
  
  const isPro = hasProTier

  // Price Intelligence calculation
  const priceIntelligenceData = myProducts.map(myP => {
    // Find competitor products with similar names
    const competitors = competitorProducts.filter(cp => 
      cp.category_id === myP.category_id || 
      cp.name.toLowerCase().includes(myP.name.toLowerCase().split(' ')[0])
    )

    const prices = competitors.map(c => c.price).filter(p => p > 0)
    const minPrice = prices.length > 0 ? Math.min(...prices) : myP.price * 0.9
    const maxPrice = prices.length > 0 ? Math.max(...prices) : myP.price * 1.2
    const avgPrice = prices.length > 0 ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : myP.price

    let status: 'cheaper' | 'average' | 'expensive' = 'average'
    if (myP.price < avgPrice * 0.95) status = 'cheaper'
    else if (myP.price > avgPrice * 1.05) status = 'expensive'

    const recommendedPrice = Math.round(minPrice > 0 ? minPrice * 0.98 : myP.price * 0.95)

    return {
      product: myP,
      minPrice,
      maxPrice,
      avgPrice,
      status,
      recommendedPrice,
      competitorCount: competitors.length
    }
  })

  // Missed opportunities: trending market products not in my store
  const missedOpportunities = trendingMarket.filter(tp => 
    !myProducts.some(mp => mp.name.toLowerCase().includes(tp.name.toLowerCase().split(' ')[0]))
  ).slice(0, 5)

  const handleSendChat = async (e?: React.FormEvent, customMsg?: string) => {
    if (e) e.preventDefault()
    const textToSend = customMsg || chatMessage
    if (!textToSend.trim() || chatLoading) return

    const newHistory = [...chatHistory, { role: 'user' as const, content: textToSend }]
    setChatHistory(newHistory)
    if (!customMsg) setChatMessage('')
    setChatLoading(true)

    try {
      const res = await fetch('/api/ai/business-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          storeData: {
            storeName: store?.name,
            totalProducts: myProducts.length,
            products: myProducts.map(p => ({
              name: p.name,
              price: p.price,
              views: p.views_count || 0,
              searches: p.search_count || 0
            })),
            marketComparison: priceIntelligenceData.slice(0, 10).map(d => ({
              product: d.product.name,
              myPrice: d.product.price,
              marketAvg: d.avgPrice,
              status: d.status
            }))
          }
        })
      })

      const data = await res.json()
      if (data.reply) {
        const finalHistory = [...newHistory, { role: 'ai', content: data.reply }]
        setChatHistory(finalHistory as any)
        
        // Save chat history to DB
        saveChatHistory('business', finalHistory).catch(() => {})
      } else {
        toast.error(data.error || "AI javob berishda xatolik yuz berdi")
      }
    } catch (err) {
      toast.error("Tarmoq xatosi yuz berdi")
    } finally {
      setChatLoading(false)
    }
  }

  if (!isPro) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
          <Lock className="w-10 h-10 text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold mb-4 font-heading">Business Pro Imkoniyatlari</h1>
        <p className="opacity-70 mb-8 max-w-xl mx-auto leading-relaxed">
          Kengaytirilgan Biznes Tahlillar (Analytics), Raqobatchilar Narx Razvedkasi (Price Intelligence), Sun'iy Intellekt Maslahatchisi va Bozor Trendlaridan to'liq foydalanish uchun Business Pro tarifini faollashtiring.
        </p>
        <Link href="/seller/subscription" className="btn-primary bg-blue-600 shadow-xl px-8 py-3.5">
          Tarifni faollashtirish
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-600 text-white uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Business Pro
            </span>
            <span className="text-xs opacity-60 font-medium">Do'kon: {store?.name}</span>
          </div>
          <h1 className="text-3xl font-bold font-heading text-[#192837]">
            Biznes Tahlili & AI Boshqaruv
          </h1>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto p-1.5 rounded-2xl bg-black/5 border border-black/10">
          {[
            { id: 'analytics', label: '📊 Business Analytics' },
            { id: 'pricing', label: '💰 Price Intelligence' },
            { id: 'assistant', label: '🤖 AI Assistant' },
            { id: 'insights', label: '📈 Insights' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-[#192837] opacity-70 hover:opacity-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: BUSINESS ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-8">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card p-5 border bg-white shadow-sm">
              <div className="flex items-center gap-3 mb-2 opacity-70">
                <ShoppingBag className="w-5 h-5 text-blue-600" />
                <span className="text-xs font-semibold">Do'kon mahsulotlari</span>
              </div>
              <p className="text-2xl font-bold">{myProducts.length} ta</p>
            </div>
            <div className="card p-5 border bg-white shadow-sm">
              <div className="flex items-center gap-3 mb-2 opacity-70">
                <Eye className="w-5 h-5 text-purple-600" />
                <span className="text-xs font-semibold">Umumiy ko'rishlar</span>
              </div>
              <p className="text-2xl font-bold">
                {myProducts.reduce((sum, p) => sum + (p.views_count || 0), 0)} marta
              </p>
            </div>
            <div className="card p-5 border bg-white shadow-sm">
              <div className="flex items-center gap-3 mb-2 opacity-70">
                <Search className="w-5 h-5 text-green-600" />
                <span className="text-xs font-semibold">Qidiruvlar soni</span>
              </div>
              <p className="text-2xl font-bold">
                {myProducts.reduce((sum, p) => sum + (p.search_count || 0), 0)} marta
              </p>
            </div>
            <div className="card p-5 border bg-white shadow-sm">
              <div className="flex items-center gap-3 mb-2 opacity-70">
                <TrendingUp className="w-5 h-5 text-orange-600" />
                <span className="text-xs font-semibold">Eng ommabop tovar</span>
              </div>
              <p className="text-sm font-bold truncate">{myProducts[0]?.name || "Mavjud emas"}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Top Demand Products in My Store */}
            <div className="card p-6 border bg-white shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b pb-4">
                <div>
                  <h3 className="font-bold text-lg">Eng Yuqori Talabga Ega Mahsulotlaringiz</h3>
                  <p className="text-xs opacity-60">Xaridorlar eng ko'p qidirayotgan va ko'rayotgan tovarlar</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700">Talab Yuqori</span>
              </div>

              <div className="space-y-3">
                {myProducts.slice(0, 6).map((p, i) => (
                  <div key={p.id} className="flex items-center justify-between p-3.5 rounded-xl bg-black/5 hover:bg-black/10 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-white text-xs font-bold flex items-center justify-center shadow-sm">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate max-w-[200px] sm:max-w-[260px]">{p.name}</p>
                        <p className="text-xs opacity-60">{p.price.toLocaleString()} so'm</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs font-semibold">
                      <span className="flex items-center gap-1 text-blue-600">
                        <Eye className="w-3.5 h-3.5" /> {p.views_count || 0}
                      </span>
                      <span className="flex items-center gap-1 text-green-600">
                        <Search className="w-3.5 h-3.5" /> {p.search_count || 0}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Missed Opportunities: High Market Demand, Missing in Store */}
            <div className="card p-6 border bg-white shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b pb-4">
                <div>
                  <h3 className="font-bold text-lg text-orange-600 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" /> Boy Berilgan Imkoniyatlar
                  </h3>
                  <p className="text-xs opacity-60">Foydalanuvchilar qidirayotgan, ammo do'koningizda yo'q tovarlar</p>
                </div>
              </div>

              <div className="space-y-3">
                {missedOpportunities.map((tp, i) => (
                  <div key={tp.id} className="p-3.5 rounded-xl border border-orange-500/20 bg-orange-50/50 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm text-[#192837]">{tp.name}</p>
                      <p className="text-xs opacity-70">Bozorda o'rtacha: {tp.price.toLocaleString()} so'm</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold px-2 py-1 rounded bg-orange-200/60 text-orange-800">
                        🔥 Yuqori qiziqish
                      </span>
                      <p className="text-[11px] opacity-60 mt-1">{tp.views_count || 50}+ qidiruv</p>
                    </div>
                  </div>
                ))}

                <div className="p-4 rounded-xl bg-blue-50 text-blue-800 text-xs flex items-start gap-2.5">
                  <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>Maslahat:</strong> Ushbu tovarlarni do'koningiz assortimentiga qo'shish orqali yangi xaridorlar oqimini 40% ga oshirishingiz mumkin.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRICE INTELLIGENCE */}
      {activeTab === 'pricing' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold font-heading">Raqobatchilar va Bozor Narx Tahlili</h2>
              <p className="text-sm opacity-60">Do'koningizdagi tovarlar narxlarini umumiy bozor bilan real vaqtda solishtiring</p>
            </div>
          </div>

          <div className="card p-0 overflow-hidden shadow-sm border bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b text-xs font-semibold uppercase tracking-wider opacity-60 bg-black/5">
                    <th className="p-4">Mahsulot</th>
                    <th className="p-4">Sizning Narxingiz</th>
                    <th className="p-4">Bozor Diapazoni (Min - Max)</th>
                    <th className="p-4">Bozor Holati</th>
                    <th className="p-4">AI Tavsiya Narxi</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-sm">
                  {priceIntelligenceData.map((d, idx) => (
                    <tr key={idx} className="hover:bg-black/5 transition-colors">
                      <td className="p-4 font-bold max-w-[220px] truncate">{d.product.name}</td>
                      <td className="p-4 font-semibold text-blue-600">
                        {d.product.price.toLocaleString()} so'm
                      </td>
                      <td className="p-4 text-xs font-medium">
                        <span className="text-green-600">{d.minPrice.toLocaleString()}</span> — <span className="text-red-500">{d.maxPrice.toLocaleString()} so'm</span>
                        <span className="block opacity-50 text-[11px]">O'rtacha: {d.avgPrice.toLocaleString()} so'm</span>
                      </td>
                      <td className="p-4">
                        {d.status === 'cheaper' && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-green-700 bg-green-100/80 px-2.5 py-1 rounded-full">
                            <ArrowDownRight className="w-3.5 h-3.5" /> Arzonroq
                          </span>
                        )}
                        {d.status === 'average' && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 bg-blue-100/80 px-2.5 py-1 rounded-full">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Bozor narxida
                          </span>
                        )}
                        {d.status === 'expensive' && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100/80 px-2.5 py-1 rounded-full">
                            <ArrowUpRight className="w-3.5 h-3.5" /> Qimmatroq
                          </span>
                        )}
                      </td>
                      <td className="p-4 font-bold text-purple-700 text-xs sm:text-sm">
                        ✨ {d.recommendedPrice.toLocaleString()} so'm
                        <span className="block text-[10px] font-normal opacity-70">Maksimal sotuv uchun</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AI BUSINESS ASSISTANT */}
      {activeTab === 'assistant' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Prompts Panel */}
          <div className="space-y-4">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" /> Tezkor Savollar
            </h3>
            <div className="space-y-2">
              {[
                "Qaysi mahsulotlarimga talab yuqori?",
                "Qaysi mahsulotlarim raqobatchilardan qimmatroq?",
                "Do'konim savdosini oshirish uchun qanday maslahat berasiz?",
                "Qaysi tovarlar narxini tushirishim kerak?"
              ].map((query, i) => (
                <button
                  key={i}
                  onClick={() => handleSendChat(undefined, query)}
                  disabled={chatLoading}
                  className="w-full text-left p-3 rounded-xl bg-white border border-black/10 hover:border-purple-500 text-xs font-semibold transition-all hover:shadow-sm"
                >
                  💬 {query}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white space-y-2 shadow-lg">
              <p className="font-bold text-sm">Doimiy Maslahat</p>
              <p className="text-xs opacity-90 leading-relaxed">
                AI do'koningizning real ma'lumotlari va bozor talabini tahlil qilgan holda har qanday strategik savolingizga yordam beradi.
              </p>
            </div>
          </div>

          {/* Chat Window */}
          <div className="lg:col-span-2 card p-6 bg-white border shadow-sm flex flex-col h-[560px]">
            <div className="flex items-center gap-3 border-b pb-4 mb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <Bot className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-bold text-base">AI Business Advisor</h3>
                <p className="text-xs opacity-60">Gemini 3.1 Flash asosida do'koningiz ma'lumotlari tahlili</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 p-2">
              {chatHistory.map((msg, i) => (
                <div 
                  key={i} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`p-4 rounded-2xl text-sm max-w-[85%] leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-br-none shadow-sm' 
                      : 'bg-black/5 text-[#192837] rounded-bl-none border border-black/5'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}

              {chatLoading && (
                <div className="flex justify-start">
                  <div className="p-4 rounded-2xl bg-black/5 text-xs opacity-60 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-600 animate-pulse" />
                    Do'kon tahlil qilinmoqda va javob yozilmoqda...
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={e => handleSendChat(e)} className="flex gap-2 pt-4 border-t mt-2">
              <input 
                type="text" 
                value={chatMessage} 
                onChange={e => setChatMessage(e.target.value)}
                placeholder="Savolingizni yozing..."
                className="input flex-1"
                disabled={chatLoading}
              />
              <button 
                type="submit" 
                disabled={chatLoading || !chatMessage.trim()}
                className="btn-primary bg-purple-600 px-6"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 4: BUSINESS INSIGHTS */}
      {activeTab === 'insights' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card p-6 border bg-gradient-to-br from-green-50 to-white">
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-green-700" />
              </div>
              <h3 className="font-bold text-base mb-2">Eng Yaxshi Ishlayotgan Mahsulotlar</h3>
              <p className="text-xs opacity-70 leading-relaxed mb-4">
                Do'koningizda eng ko'p konversiya va qidiruv keltirayotgan tovarlar. Ularning qoldig'i tugab qolmasligini nazorat qiling.
              </p>
              <div className="font-bold text-sm text-green-800">
                ⭐ {myProducts[0]?.name || "Tovar yo'q"}
              </div>
            </div>

            <div className="card p-6 border bg-gradient-to-br from-purple-50 to-white">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center mb-4">
                <DollarSign className="w-6 h-6 text-purple-700" />
              </div>
              <h3 className="font-bold text-base mb-2">Narx Optimallashtirish</h3>
              <p className="text-xs opacity-70 leading-relaxed mb-4">
                Raqobatchilardan qimmatroq bo'lgan tovarlar narxini 5-7% ga pasaytirsangiz, qidiruv natijalarida eng birinchi bo'lib chiqasiz.
              </p>
              <div className="font-bold text-sm text-purple-800">
                💰 {priceIntelligenceData.filter(d => d.status === 'expensive').length} ta tovar narxini ko'rib chiqish kerak
              </div>
            </div>

            <div className="card p-6 border bg-gradient-to-br from-blue-50 to-white">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center mb-4">
                <Lightbulb className="w-6 h-6 text-blue-700" />
              </div>
              <h3 className="font-bold text-base mb-2">Bozor Trendiga Moslashish</h3>
              <p className="text-xs opacity-70 leading-relaxed mb-4">
                Xaridorlar qidirayotgan ammo sizda yo'q tovarlarni kiritish orqali do'kon aylanmasini kengaytiring.
              </p>
              <div className="font-bold text-sm text-blue-800">
                🚀 {missedOpportunities.length} ta yangi tovar tavsiya etildi
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
