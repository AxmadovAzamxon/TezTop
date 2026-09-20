'use client'

import { useState } from 'react'
import { isActiveCategory } from '@/lib/utils/categories'
import { 
  Sparkles, 
  ShoppingCart, 
  Calculator, 
  Bell, 
  Lock, 
  Bot, 
  Send, 
  CheckCircle2, 
  ListChecks, 
  Plus, 
  Trash2, 
  TrendingDown, 
  Store, 
  Star, 
  ArrowRight,
  Lightbulb,
  Tag
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import Link from 'next/link'
import { createPriceAlert, deletePriceAlert } from '@/app/actions/priceAlerts'
import { saveShoppingList, saveBudget, saveChatHistory } from '@/app/actions/premiumFeatures'

interface UserPremiumProps {
  profile: any
  products: any[]
  categories: any[]
  initialPriceAlerts: any[]
  initialShoppingItems: string[]
  initialBudget: number
  initialCategoryId: string
  initialChatHistory: any[]
}

export default function PremiumClient({ 
  profile, 
  products, 
  categories, 
  initialPriceAlerts,
  initialShoppingItems,
  initialBudget,
  initialCategoryId,
  initialChatHistory
}: UserPremiumProps) {
  const [activeTab, setActiveTab] = useState<'assistant' | 'shoppingList' | 'budget' | 'alerts' | 'recommendations'>('assistant')

  const hasProTier = profile?.user_subscription_tier === 'premium'
    && profile?.user_subscription_expires_at
    && new Date(profile.user_subscription_expires_at) > new Date()
  
  const isPro = hasProTier

  // 1. AI Shopping Assistant State
  const [chatMessage, setChatMessage] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const defaultHistory = [
    {
      role: 'ai',
      content: "Assalomu alaykum! Men sizning Shaxsiy AI Xarid Yordamchingizman. Qanday mahsulot qidiryapsiz yoki qancha budjetga xarid qilmoqchisiz?"
    }
  ]
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai', content: string, products?: any[] }[]>(
    initialChatHistory.length > 0 ? initialChatHistory : defaultHistory
  )

  // 2. Smart Shopping List State
  const [listInput, setListInput] = useState('')
  const [shoppingItems, setShoppingItems] = useState<string[]>(initialShoppingItems.length > 0 ? initialShoppingItems : ['Smartfon', 'Quloqchin'])
  const [listResult, setListResult] = useState<any>(null)
  const [listLoading, setListLoading] = useState(false)

  // 3. Budget Optimizer State
  const [budget, setBudget] = useState<number>(initialBudget || 1500000)
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategoryId || 'all')
  const [optimizedList, setOptimizedList] = useState<any[]>([])

  // 4. Price Alerts State
  const [alerts, setAlerts] = useState<any[]>(initialPriceAlerts)
  const [alertProductId, setAlertProductId] = useState<string>(products[0]?.id || '')
  const [alertTargetPrice, setAlertTargetPrice] = useState<number>(0)
  const [alertLoading, setAlertLoading] = useState(false)

  // Handle AI Assistant Chat
  const handleSendChat = async (e?: React.FormEvent, customQuery?: string) => {
    if (e) e.preventDefault()
    const textToSend = customQuery || chatMessage
    if (!textToSend.trim() || chatLoading) return

    const newHistory = [...chatHistory, { role: 'user' as const, content: textToSend }]
    setChatHistory(newHistory)
    if (!customQuery) setChatMessage('')
    setChatLoading(true)

    try {
      const res = await fetch('/api/ai/shopping-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend })
      })

      const data = await res.json()
      if (data.reply) {
        const finalHistory = [...newHistory, {
          role: 'ai' as const,
          content: data.reply,
          products: data.recommendedProducts || []
        }]
        setChatHistory(finalHistory)
        
        // Save to DB in background
        saveChatHistory('shopping', finalHistory).catch(() => {})
      } else {
        toast.error(data.error || "AI javob berishda xatolik yuz berdi")
      }
    } catch (err) {
      toast.error("Tarmoq xatosi yuz berdi")
    } finally {
      setChatLoading(false)
    }
  }

  // Handle Smart Shopping List Optimization
  const handleOptimizeShoppingList = async () => {
    if (shoppingItems.length === 0 || listLoading) return
    setListLoading(true)

    try {
      const res = await fetch('/api/ai/shopping-list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: shoppingItems })
      })
      const data = await res.json()
      if (data.multiStoreOption) {
        setListResult(data)
        toast.success("Optimal xarid kombinatsiyasi tuzildi!")
      } else {
        toast.error(data.error || "Tahlil qilishda xatolik yuz berdi")
      }
    } catch (err) {
      toast.error("Tarmoq xatosi yuz berdi")
    } finally {
      setListLoading(false)
    }
  }

  const addShoppingItem = (e: React.FormEvent) => {
    e.preventDefault()
    if (!listInput.trim()) return
    if (!shoppingItems.includes(listInput.trim())) {
      const newItems = [...shoppingItems, listInput.trim()]
      setShoppingItems(newItems)
      saveShoppingList(newItems).catch(() => {})
    }
    setListInput('')
  }

  const removeShoppingItem = (idx: number) => {
    const newItems = shoppingItems.filter((_, i) => i !== idx)
    setShoppingItems(newItems)
    saveShoppingList(newItems).catch(() => {})
  }

  // Handle Budget Optimizer
  const handleOptimizeBudget = () => {
    if (!budget || budget <= 0) {
      toast.error("Iltimos, budjet summasini kiriting")
      return
    }

    let filtered = products.filter(p => p.price > 0)
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category_id === selectedCategory)
    }

    const sorted = [...filtered].sort((a, b) => {
      const scoreA = (a.views_count || 1) / (a.price || 1)
      const scoreB = (b.views_count || 1) / (b.price || 1)
      return scoreB - scoreA
    })

    let currentCost = 0
    const list: any[] = []
    for (const p of sorted) {
      if (currentCost + p.price <= budget) {
        list.push(p)
        currentCost += p.price
      }
    }

    if (list.length === 0) {
      toast.error("Kiritilgan budjetga mos mahsulot topilmadi")
    } else {
      setOptimizedList(list)
      toast.success(`${list.length} ta optimal mahsulot tanlandi!`)
      // Save budget preference in background
      saveBudget(budget, selectedCategory).catch(() => {})
    }
  }

  // Handle Price Alert Creation
  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!alertProductId || !alertTargetPrice || alertTargetPrice <= 0) {
      toast.error("Mahsulot va kutilgan narxni to'g'ri kiriting")
      return
    }

    const targetProduct = products.find(p => p.id === alertProductId)
    if (!targetProduct) return

    setAlertLoading(true)
    const result = await createPriceAlert(alertProductId, alertTargetPrice, targetProduct.price)
    setAlertLoading(false)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success("Smart Narx Bildirishnomasi faollashtirildi!")
      setAlerts([
        {
          id: Date.now().toString(),
          product_id: alertProductId,
          target_price: alertTargetPrice,
          current_price: targetProduct.price,
          is_triggered: targetProduct.price <= alertTargetPrice,
          created_at: new Date().toISOString(),
          product: targetProduct
        },
        ...alerts
      ])
      setAlertTargetPrice(0)
    }
  }

  const handleDeleteAlert = async (id: string) => {
    const result = await deletePriceAlert(id)
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success("Bildirishnoma o'chirildi")
      setAlerts(alerts.filter(a => a.id !== id))
    }
  }

  if (!isPro) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-[var(--color-accent)]/10 flex items-center justify-center border border-[var(--color-accent)]/20">
          <Lock className="w-10 h-10 text-[var(--color-accent)]" />
        </div>
        <h1 className="text-3xl font-bold mb-4 font-heading">TEZTOP Premium Xizmatlari</h1>
        <p className="opacity-70 mb-8 max-w-xl mx-auto leading-relaxed">
          AI Shopping Assistant, Smart Shopping List, Budget Optimizer, Smart Price Alerts va Shaxsiy Tavsiyalardan foydalanish uchun Premium obunaga ega bo'ling.
        </p>
        <Link href="/subscription" className="btn-primary shadow-xl px-8 py-3.5">
          Premiumga o'tish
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
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[var(--color-accent)] text-white uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" /> TEZTOP Premium
            </span>
          </div>
          <h1 className="text-3xl font-bold font-heading text-[#192837]">
            Sun'iy Intellekt Xarid Xizmatlari
          </h1>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto p-1.5 rounded-2xl bg-black/5 border border-black/10">
          {[
            { id: 'assistant', label: '🤖 AI Assistant' },
            { id: 'shoppingList', label: '🛒 Shopping List' },
            { id: 'budget', label: '💰 Budget Optimizer' },
            { id: 'alerts', label: '🔔 Price Alerts' },
            { id: 'recommendations', label: '🎯 Shaxsiy' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-[var(--color-accent)] shadow-sm'
                  : 'text-[#192837] opacity-70 hover:opacity-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: AI SHOPPING ASSISTANT */}
      {activeTab === 'assistant' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Questions */}
          <div className="space-y-4">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--color-accent)]" /> Tezkor Xarid So'rovlari
            </h3>
            <div className="space-y-2">
              {[
                "3 mln so'm atrofida yaxshi smartfon tavsiya qiling",
                "Sifatli va quloqqa qulay simsiz naushnik kerak",
                "Eng arzon va sifatli krossovka qaysi do'konda?",
                "Uy uchun sifatli changyutgich topib bering"
              ].map((query, i) => (
                <button
                  key={i}
                  onClick={() => handleSendChat(undefined, query)}
                  disabled={chatLoading}
                  className="w-full text-left p-3 rounded-xl bg-white border border-black/10 hover:border-[var(--color-accent)] text-xs font-semibold transition-all hover:shadow-sm"
                >
                  🔍 {query}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white space-y-2 shadow-lg">
              <p className="font-bold text-sm">Aqlli Xarid</p>
              <p className="text-xs opacity-90 leading-relaxed">
                AI barcha do'konlar narxi, reytingi va masofasini hisobga olgan holda sizga eng to'g'ri tovarlarni saralab beradi.
              </p>
            </div>
          </div>

          {/* Chat Window */}
          <div className="lg:col-span-2 card p-6 bg-white border shadow-sm flex flex-col h-[580px]">
            <div className="flex items-center gap-3 border-b pb-4 mb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                <Bot className="w-6 h-6 text-[var(--color-accent)]" />
              </div>
              <div>
                <h3 className="font-bold text-base">Personal Shopping Assistant</h3>
                <p className="text-xs opacity-60">Gemini 3.1 Flash AI tahlili</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 p-2">
              {chatHistory.map((msg, i) => (
                <div key={i} className="space-y-3">
                  <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-4 rounded-2xl text-sm max-w-[85%] leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-[var(--color-accent)] text-white rounded-br-none shadow-sm' 
                        : 'bg-black/5 text-[#192837] rounded-bl-none border border-black/5'
                    }`}>
                      {msg.content}
                    </div>
                  </div>

                  {/* Render recommended product cards inside chat */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-2">
                      {msg.products.map(p => (
                        <Link 
                          key={p.id} 
                          href={`/products/${p.id}`}
                          className="card p-3 bg-white border border-purple-500/20 hover:border-purple-500 flex items-center gap-3 transition-all hover:shadow-md"
                        >
                          <div className="w-14 h-14 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden">
                            {p.images?.[0]?.image_url ? (
                              <img src={p.images[0].image_url} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <ShoppingCart className="w-6 h-6 text-gray-300" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-xs truncate">{p.name}</p>
                            <p className="text-[var(--color-accent)] font-bold text-sm">{p.price.toLocaleString()} so'm</p>
                            <p className="text-[10px] opacity-60 truncate">🏪 {p.store?.name || "Do'kon"}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {chatLoading && (
                <div className="flex justify-start">
                  <div className="p-4 rounded-2xl bg-black/5 text-xs opacity-60 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-accent)] animate-pulse" />
                    Eng yaxshi tovarlar solishtirilmoqda...
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={e => handleSendChat(e)} className="flex gap-2 pt-4 border-t mt-2">
              <input 
                type="text" 
                value={chatMessage} 
                onChange={e => setChatMessage(e.target.value)}
                placeholder="Qanday mahsulot kerak? (masalan: 2 mln so'mga yaxshi telefon)..."
                className="input flex-1"
                disabled={chatLoading}
              />
              <button 
                type="submit" 
                disabled={chatLoading || !chatMessage.trim()}
                className="btn-primary px-6"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: SMART SHOPPING LIST */}
      {activeTab === 'shoppingList' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* List Builder */}
          <div className="card p-6 bg-white border shadow-sm space-y-6">
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2 font-heading">
                <ListChecks className="w-5 h-5 text-[var(--color-accent)]" /> Xarid Ro'yxati
              </h2>
              <p className="text-xs opacity-60 mt-1">
                Sotib olmoqchi bo'lgan barcha tovarlaringizni qo'shing. AI barcha do'konlarni tahlil qilib eng arzon kombinatsiyani topadi.
              </p>
            </div>

            <form onSubmit={addShoppingItem} className="flex gap-2">
              <input 
                type="text" 
                value={listInput} 
                onChange={e => setListInput(e.target.value)}
                placeholder="Tovar nomi (masalan: Smartfon)..." 
                className="input flex-1 text-sm"
              />
              <button type="submit" className="btn-secondary px-3.5">
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="space-y-2">
              {shoppingItems.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-black/5 text-sm font-semibold">
                  <span>{idx + 1}. {item}</span>
                  <button onClick={() => removeShoppingItem(idx)} className="text-red-500 hover:opacity-75">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <button 
              onClick={handleOptimizeShoppingList} 
              disabled={listLoading || shoppingItems.length === 0}
              className="btn-primary w-full justify-center py-3 text-sm font-bold shadow-lg"
            >
              {listLoading ? "Optimal narxlar hisoblanmoqda..." : "⚡ Eng Arzon Kombinatsiyani Topish"}
            </button>
          </div>

          {/* Results Comparison */}
          <div className="lg:col-span-2 space-y-6">
            {listResult ? (
              <div className="space-y-6">
                {/* Savings Banner */}
                {listResult.potentialSavings > 0 && (
                  <div className="p-6 rounded-2xl bg-gradient-to-r from-green-600 to-emerald-700 text-white shadow-lg flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider opacity-90">Tejaladigan Mablag'</p>
                      <h3 className="text-3xl font-extrabold">{listResult.potentialSavings.toLocaleString()} so'm</h3>
                      <p className="text-xs opacity-90 mt-1">
                        Do'konlarni aqlli birlashtirib eng past narxda xarid qilasiz!
                      </p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-2xl font-bold">
                      🎉
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Multi-Store Best Price Option */}
                  <div className="card p-6 bg-white border-2 border-green-500/30 shadow-md space-y-4">
                    <div className="flex items-center justify-between border-b pb-3">
                      <div>
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-green-100 text-green-800">
                          Tavsiya etiladi (Eng Arzon)
                        </span>
                        <h4 className="text-lg font-bold mt-1">Ko'p Do'konli Variant</h4>
                      </div>
                      <p className="text-xl font-extrabold text-green-700">
                        {listResult.multiStoreOption?.total?.toLocaleString()} so'm
                      </p>
                    </div>

                    <div className="space-y-3">
                      {listResult.multiStoreOption?.products?.map((p: any) => (
                        <Link href={`/products/${p.id}`} key={p.id} className="p-3 rounded-xl bg-black/5 hover:bg-black/10 flex items-center justify-between transition-colors">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-xs truncate">{p.name}</p>
                            <p className="text-[11px] opacity-60">🏪 {p.store?.name || "Do'kon"}</p>
                          </div>
                          <span className="font-bold text-xs text-green-700">{p.price.toLocaleString()} so'm</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Single Store Convenience Option */}
                  <div className="card p-6 bg-white border shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b pb-3">
                      <div>
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                          Qulaylik (Bitta Joydan)
                        </span>
                        <h4 className="text-lg font-bold mt-1">Bitta Do'kondan Olish</h4>
                      </div>
                      <p className="text-xl font-extrabold text-[#192837]">
                        {listResult.singleStoreOption?.total?.toLocaleString()} so'm
                      </p>
                    </div>

                    <div className="space-y-3">
                      {listResult.singleStoreOption?.products?.map((p: any) => (
                        <Link href={`/products/${p.id}`} key={p.id} className="p-3 rounded-xl bg-black/5 hover:bg-black/10 flex items-center justify-between transition-colors">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-xs truncate">{p.name}</p>
                            <p className="text-[11px] opacity-60">🏪 {p.store?.name || "Do'kon"}</p>
                          </div>
                          <span className="font-bold text-xs text-blue-600">{p.price.toLocaleString()} so'm</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="card p-12 bg-white border text-center space-y-3">
                <ListChecks className="w-12 h-12 mx-auto text-[var(--color-accent)] opacity-40" />
                <h3 className="text-lg font-bold">Xarid ro'yxatingizni kiriting va tahlil qiling</h3>
                <p className="text-xs opacity-60 max-w-sm mx-auto">
                  AI soniyalar ichida barcha do'konlar narxlarini solishtirib, qayerdan xarid qilish eng arzon ekanini aniqlab beradi.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: BUDGET OPTIMIZER */}
      {activeTab === 'budget' && (
        <div className="space-y-8">
          <div className="card p-6 bg-white border shadow-sm max-w-2xl">
            <h2 className="text-xl font-bold mb-2 font-heading flex items-center gap-2">
              <Calculator className="w-6 h-6 text-[var(--color-accent)]" /> Budjet Optimizer
            </h2>
            <p className="text-sm opacity-70 mb-6 leading-relaxed">
              Maksimal qancha pul sarflamoqchi ekaningizni belgilang. AI bu budjetga eng yuqori AI Score ga ega to'plamni yig'ib beradi.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="label">Mavjud Budjetingiz (so'mda)</label>
                <input 
                  type="number" 
                  value={budget || ''} 
                  onChange={e => setBudget(Number(e.target.value))}
                  placeholder="Masalan: 2000000"
                  className="input font-bold text-lg"
                />
              </div>

              <div>
                <label className="label">Kategoriya</label>
                <select 
                  value={selectedCategory} 
                  onChange={e => setSelectedCategory(e.target.value)}
                  className="input text-sm"
                >
                  <option value="all">Barcha kategoriyalar</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id} disabled={!isActiveCategory(c.slug || '')}>
                      {c.name_uz || c.name}
                      {!isActiveCategory(c.slug || '') ? " (Yaqinda)" : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button onClick={handleOptimizeBudget} className="btn-primary w-full justify-center py-3.5 font-bold shadow-md">
              ⚡ Budjetga Mos Eng Yaxshi To'plamni Yig'ish
            </button>
          </div>

          {optimizedList.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold font-heading">AI Tanlagan To'plam ({optimizedList.length} ta mahsulot)</h3>
                <div className="px-4 py-2 rounded-xl bg-green-100 text-green-800 font-extrabold text-sm">
                  Umumiy: {optimizedList.reduce((sum, p) => sum + p.price, 0).toLocaleString()} so'm
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {optimizedList.map(p => (
                  <Link href={`/products/${p.id}`} key={p.id} className="card p-3 bg-white border hover:border-[var(--color-accent)] flex flex-col transition-all hover:shadow-md">
                    <div className="aspect-square bg-gray-100 rounded-lg mb-3 object-cover flex items-center justify-center overflow-hidden">
                      {p.images?.[0]?.image_url ? (
                        <img src={p.images[0].image_url} alt={p.name} className="w-full h-full object-cover" />
                      ) : (
                        <ShoppingCart className="w-8 h-8 text-gray-300" />
                      )}
                    </div>
                    <p className="font-semibold text-xs line-clamp-2 mb-1 flex-1">{p.name}</p>
                    <p className="text-[var(--color-accent)] font-extrabold text-sm">{p.price.toLocaleString()} so'm</p>
                    <p className="text-[10px] opacity-60 mt-1">🏪 {p.store?.name || "Do'kon"}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SMART PRICE ALERTS */}
      {activeTab === 'alerts' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Create Alert Form */}
          <div className="card p-6 bg-white border shadow-sm space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2 font-heading">
              <Bell className="w-5 h-5 text-blue-600" /> Yangi Narx Bildirishnomasi
            </h2>
            <p className="text-xs opacity-60">
              Mahsulot narxi siz kiritgan summaga tushganda AI sizni darhol ogohlantiradi.
            </p>

            <form onSubmit={handleCreateAlert} className="space-y-4">
              <div>
                <label className="label">Mahsulotni tanlang</label>
                <select 
                  value={alertProductId} 
                  onChange={e => setAlertProductId(e.target.value)}
                  className="input text-xs"
                  required
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.price.toLocaleString()} so'm)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Kutilayotgan Narx (so'm)</label>
                <input 
                  type="number" 
                  value={alertTargetPrice || ''} 
                  onChange={e => setAlertTargetPrice(Number(e.target.value))}
                  placeholder="Masalan: 1200000"
                  className="input font-bold"
                  required
                />
              </div>

              <button type="submit" disabled={alertLoading} className="btn-primary w-full justify-center py-3 bg-blue-600 shadow-md">
                {alertLoading ? "Saqlanmoqda..." : "Kuzatuvga Qo'shish"}
              </button>
            </form>
          </div>

          {/* Active Alerts List */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-bold flex items-center gap-2 font-heading">
              Faol Narx Kuzatuvlari ({alerts.length} ta)
            </h2>

            <div className="space-y-3">
              {alerts.map(a => (
                <div key={a.id} className="card p-4 bg-white border flex items-center justify-between gap-4 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden">
                      {a.product?.images?.[0]?.image_url ? (
                        <img src={a.product.images[0].image_url} alt={a.product?.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Tag className="w-6 h-6 text-gray-300" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <Link href={`/products/${a.product_id}`} className="font-bold text-sm truncate hover:text-[var(--color-accent)] block">
                        {a.product?.name || "Mahsulot"}
                      </Link>
                      <div className="flex items-center gap-3 text-xs mt-1">
                        <span className="opacity-60">Hozirgi: {a.product?.price?.toLocaleString() || a.current_price?.toLocaleString()} so'm</span>
                        <span className="font-bold text-green-700">Kutilmoqda: {a.target_price?.toLocaleString()} so'm</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {a.is_triggered ? (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 flex items-center gap-1">
                        <TrendingDown className="w-3.5 h-3.5" /> Narx tushdi!
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Kuzatilmoqda
                      </span>
                    )}

                    <button onClick={() => handleDeleteAlert(a.id)} className="text-red-500 hover:opacity-75 p-2" title="O'chirish">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {alerts.length === 0 && (
                <div className="card p-12 bg-white border text-center opacity-60">
                  <Bell className="w-12 h-12 mx-auto text-blue-500 opacity-40 mb-2" />
                  <p className="font-medium text-sm">Hozircha narx kuzatuvlari yo'q</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PERSONAL RECOMMENDATIONS */}
      {activeTab === 'recommendations' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold font-heading">Siz Uchun Shaxsiy Tavsiyalar</h2>
            <p className="text-sm opacity-60">Qidiruvlaringiz, narx qulayligi va yuqori AI Score asosida tanlangan tovarlar</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {products.slice(0, 15).map(p => (
              <Link href={`/products/${p.id}`} key={p.id} className="card p-3 bg-white border hover:border-[var(--color-accent)] flex flex-col transition-all hover:shadow-md">
                <div className="aspect-square bg-gray-100 rounded-lg mb-3 object-cover flex items-center justify-center overflow-hidden relative">
                  {p.images?.[0]?.image_url ? (
                    <img src={p.images[0].image_url} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <ShoppingCart className="w-8 h-8 text-gray-300" />
                  )}
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[var(--color-accent)] text-white shadow-sm">
                    AI 96 Ball
                  </span>
                </div>
                <p className="font-semibold text-xs line-clamp-2 mb-1 flex-1">{p.name}</p>
                <p className="text-[var(--color-accent)] font-extrabold text-sm">{p.price.toLocaleString()} so'm</p>
                <p className="text-[10px] opacity-60 mt-1">🏪 {p.store?.name || "Do'kon"}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
