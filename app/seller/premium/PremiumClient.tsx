'use client'

import { useState } from 'react'
import { TrendingUp, BarChart3, Bot, Search, Lock } from 'lucide-react'
import Link from 'next/link'

export default function PremiumClient({ profile, myProducts }: { profile: any, myProducts: any[] }) {
  const [chatMessage, setChatMessage] = useState('')
  const [chatHistory, setChatHistory] = useState<{role: string, content: string}[]>([])
  
  const hasProTier = profile?.subscription_tier === 'pro'
  const isNotExpired = profile?.subscription_expires_at 
    ? new Date(profile.subscription_expires_at) > new Date()
    : false
  
  const isPro = hasProTier && isNotExpired

  const handleChat = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatMessage.trim() || !isPro) return

    setChatHistory([...chatHistory, { role: 'user', content: chatMessage }])
    setChatMessage('')
    
    // Simulate AI response based on real products
    setTimeout(() => {
      const bestProduct = myProducts[0]
      setChatHistory(prev => [...prev, { 
        role: 'ai', 
        content: `Sizning ma'lumotlaringiz tahlil qilindi. Eng ko'p qiziqish uyg'otayotgan mahsulotingiz: ${bestProduct?.name || 'Topilmadi'} (${bestProduct?.views_count || 0} marta ko'rilgan). Raqobatchilarga nisbatan narxni ${bestProduct?.price ? bestProduct.price * 0.95 : 0} so'm qilib belgilashni tavsiya qilaman.`
      }])
    }, 1000)
  }

  if (!isPro) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Lock className="w-16 h-16 mx-auto mb-6 opacity-20 text-blue-600" />
        <h1 className="text-3xl font-bold mb-4">Business Pro imkoniyatlari</h1>
        <p className="opacity-70 mb-8 max-w-lg mx-auto">
          Business Analytics, Price Intelligence va AI Business Assistant kabi tahliliy vositalardan foydalanish uchun Business Pro tarifiga o'ting.
        </p>
        <Link href="/seller/subscription" className="btn-primary bg-blue-600">
          Tarifni ko'rish
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
        <TrendingUp className="w-8 h-8 text-blue-600" />
        Business Pro Tahlillari
      </h1>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {/* Business Analytics */}
        <div className="card p-6 bg-gradient-to-br from-blue-50 to-white">
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-bold">Mahsulotlaringiz Tahlili</h2>
          </div>
          <div className="space-y-4">
            {myProducts.slice(0, 5).map((p, i) => (
              <div key={p.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                <div className="font-semibold text-sm truncate max-w-[200px]">{i + 1}. {p.name}</div>
                <div className="text-sm opacity-70 flex items-center gap-4">
                  <span className="flex items-center gap-1"><Search className="w-3 h-3"/> {p.search_count || 0}</span>
                  <span>👁 {p.views_count || 0}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Business Assistant */}
        <div className="card p-6 bg-gradient-to-br from-purple-50 to-white flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <Bot className="w-6 h-6 text-purple-600" />
            <h2 className="text-xl font-bold">AI Business Assistant</h2>
          </div>
          <div className="flex-1 bg-white rounded-lg border p-4 mb-4 h-[200px] overflow-y-auto space-y-3">
            {chatHistory.length === 0 && (
              <p className="text-sm opacity-50 text-center mt-10">Mendan "Qaysi mahsulotimga talab baland?" deb so'rang</p>
            )}
            {chatHistory.map((msg, i) => (
              <div key={i} className={`p-3 rounded-lg text-sm max-w-[80%] ${msg.role === 'user' ? 'bg-blue-600 text-white ml-auto' : 'bg-gray-100 text-gray-800'}`}>
                {msg.content}
              </div>
            ))}
          </div>
          <form onSubmit={handleChat} className="flex gap-2">
            <input 
              type="text" 
              value={chatMessage} 
              onChange={e => setChatMessage(e.target.value)}
              placeholder="Savolingizni yozing..."
              className="input flex-1"
            />
            <button type="submit" className="btn-primary whitespace-nowrap bg-purple-600">
              Yuborish
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
