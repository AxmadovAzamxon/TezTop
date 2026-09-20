'use client'

import { useEffect, useState } from 'react'
import { Crown, Sparkles, Clock, CheckCircle2, ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface SubscriptionStatusCardProps {
  profile: any
  role: 'user' | 'seller'
}

export default function SubscriptionStatusCard({ profile, role }: SubscriptionStatusCardProps) {
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number } | null>(null)

  const isPro = role === 'seller'
    ? profile?.seller_subscription_tier === 'pro' && profile?.seller_subscription_expires_at && new Date(profile.seller_subscription_expires_at) > new Date()
    : profile?.user_subscription_tier === 'premium' && profile?.user_subscription_expires_at && new Date(profile.user_subscription_expires_at) > new Date()

  const expiryDate = role === 'seller' 
    ? (profile?.seller_subscription_expires_at ? new Date(profile.seller_subscription_expires_at) : null)
    : (profile?.user_subscription_expires_at ? new Date(profile.user_subscription_expires_at) : null)

  useEffect(() => {
    if (!isPro || !expiryDate) return

    const calculateTime = () => {
      const now = new Date().getTime()
      const distance = expiryDate.getTime() - now

      if (distance <= 0) {
        setTimeLeft(null)
        return
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24))
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))

      setTimeLeft({ days, hours, minutes })
    }

    calculateTime()
    const timer = setInterval(calculateTime, 60000)
    return () => clearInterval(timer)
  }, [isPro, expiryDate])

  if (!isPro) {
    return (
      <div className="card mb-8 p-6 bg-gradient-to-r from-gray-50 to-white border shadow-sm max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center text-gray-500 font-bold">
            Free
          </div>
          <div>
            <h3 className="font-bold text-base text-[#192837]">Joriy tarifingiz: Bepul (Free)</h3>
            <p className="text-xs opacity-60">Pro imkoniyatlardan foydalanish uchun promokod kiriting</p>
          </div>
        </div>

        <button 
          onClick={(e) => {
            e.preventDefault()
            document.getElementById('promocode')?.scrollIntoView({ behavior: 'smooth' })
          }}
          className="btn-secondary text-xs px-4 py-2.5 whitespace-nowrap"
        >
          Promokod orqali ochish
        </button>
      </div>
    )
  }

  const formattedDate = expiryDate?.toLocaleDateString('uz-UZ', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <div className="card mb-10 p-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-xl max-w-4xl mx-auto rounded-3xl relative overflow-hidden">
      <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-white/10 blur-xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-white/20 backdrop-blur-md uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-300" /> Faol Tarif
            </span>
            <span className="text-xs font-bold opacity-90">
              {role === 'seller' ? 'Business Pro' : 'TEZTOP Premium'}
            </span>
          </div>

          <h2 className="text-2xl font-bold font-heading">
            {role === 'seller' ? 'Business Pro obunangiz faol' : 'TEZTOP Premium faollashtirilgan'}
          </h2>

          <div className="flex flex-wrap items-center gap-4 text-xs opacity-90 pt-1">
            <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-xl">
              <Clock className="w-4 h-4 text-yellow-300" />
              Amal qilish muddati: <strong>{formattedDate}</strong>
            </span>

            {timeLeft && (
              <span className="bg-white/20 px-3 py-1.5 rounded-xl font-bold text-white">
                ⏳ {timeLeft.days} kun {timeLeft.hours} soat qoldi
              </span>
            )}
          </div>
        </div>

        <Link
          href={role === 'seller' ? '/seller/premium' : '/premium'}
          className="btn-primary bg-white text-blue-700 hover:bg-white/90 font-bold px-6 py-3.5 shadow-lg whitespace-nowrap flex items-center gap-2 justify-center"
        >
          <Sparkles className="w-4 h-4 text-blue-600" />
          Pro Xizmatlarga O'tish
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}
