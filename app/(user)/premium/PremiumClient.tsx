'use client'

import { useState } from 'react'
import { Sparkles, ShoppingCart, Calculator, Bell, Lock } from 'lucide-react'
import Link from 'next/link'

export default function PremiumClient({ profile, products }: { profile: any, products: any[] }) {
  const [budget, setBudget] = useState<number>(0)
  const [optimizedList, setOptimizedList] = useState<any[]>([])
  
  const hasProTier = profile?.subscription_tier === 'pro'
  const isNotExpired = profile?.subscription_expires_at 
    ? new Date(profile.subscription_expires_at) > new Date()
    : false
  
  const isPro = hasProTier && isNotExpired

  // A very basic 'real' budget optimizer algorithm:
  // Sort products by AI Score (approximate using views/price ratio for this demo), then try to fit into budget
  const handleOptimizeBudget = () => {
    if (!isPro) return

    const sorted = [...products].sort((a, b) => {
      // Mock AI score logic based on price and views
      const scoreA = (a.views_count || 1) / (a.price || 1)
      const scoreB = (b.views_count || 1) / (b.price || 1)
      return scoreB - scoreA
    })

    let currentCost = 0
    const list = []
    for (const p of sorted) {
      if (currentCost + p.price <= budget) {
        list.push(p)
        currentCost += p.price
      }
    }
    setOptimizedList(list)
  }

  if (!isPro) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Lock className="w-16 h-16 mx-auto mb-6 opacity-20" />
        <h1 className="text-3xl font-bold mb-4">Ushbu funksiyalar faqat Premium obunachilar uchun</h1>
        <p className="opacity-70 mb-8 max-w-lg mx-auto">
          AI Shopping Assistant, Budget Optimizer va Smart Price Alerts kabi eksklyuziv funksiyalardan foydalanish uchun Premium tarifiga o'ting.
        </p>
        <Link href="/subscription" className="btn-primary">
          Tarifni ko'rish
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
        <Sparkles className="w-8 h-8 text-[var(--color-accent)]" />
        AI Premium Xizmatlar
      </h1>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {/* Budget Optimizer */}
        <div className="card p-6 bg-gradient-to-br from-purple-50 to-white">
          <div className="flex items-center gap-3 mb-6">
            <Calculator className="w-6 h-6 text-[var(--color-accent)]" />
            <h2 className="text-xl font-bold">Budget Optimizer</h2>
          </div>
          <p className="text-sm opacity-70 mb-4">
            Qancha pulingiz borligini kiriting, AI sizga shu pulga eng optimal mahsulotlar kombinatsiyasini topib beradi.
          </p>
          <div className="flex gap-2">
            <input 
              type="number" 
              value={budget || ''} 
              onChange={e => setBudget(Number(e.target.value))}
              placeholder="Masalan: 500000"
              className="input flex-1"
            />
            <button onClick={handleOptimizeBudget} className="btn-primary whitespace-nowrap">
              Tahlil qilish
            </button>
          </div>
        </div>

        {/* Smart Price Alerts */}
        <div className="card p-6 bg-gradient-to-br from-blue-50 to-white">
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-6 h-6 text-blue-500" />
            <h2 className="text-xl font-bold">Smart Price Alerts</h2>
          </div>
          <p className="text-sm opacity-70 mb-4">
            Siz tanlagan mahsulotlar narxi pasayganda yoki siz belgilagan narxga tushganda AI sizga xabar yuboradi.
          </p>
          <button className="btn-primary bg-blue-500 w-full opacity-50 cursor-not-allowed">
            Yaqinda ishga tushadi
          </button>
        </div>
      </div>

      {optimizedList.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-6">AI tavsiya qilgan ro'yxat</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {optimizedList.map(p => (
              <Link href={`/products/${p.id}`} key={p.id} className="card p-3 flex flex-col hover:border-[var(--color-accent)] transition-colors">
                <div className="aspect-square bg-gray-100 rounded-lg mb-3 object-cover flex items-center justify-center overflow-hidden">
                  {p.images?.[0]?.image_url ? (
                    <img src={p.images[0].image_url} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <ShoppingCart className="w-8 h-8 text-gray-300" />
                  )}
                </div>
                <div className="font-semibold text-sm line-clamp-2 mb-1 flex-1">{p.name}</div>
                <div className="text-[var(--color-accent)] font-bold">{p.price.toLocaleString()} so'm</div>
              </Link>
            ))}
          </div>
          <div className="mt-6 p-4 bg-green-50 text-green-800 rounded-xl font-bold text-lg text-right">
            Umumiy xarajat: {optimizedList.reduce((sum, p) => sum + p.price, 0).toLocaleString()} so'm
          </div>
        </div>
      )}
    </div>
  )
}
