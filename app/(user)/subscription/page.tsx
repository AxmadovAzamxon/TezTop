import { Check, X, Crown, Sparkles } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import PromocodeInput from '@/components/subscription/PromocodeInput'
import SubscriptionStatusCard from '@/components/subscription/SubscriptionStatusCard'

export const metadata = {
  title: 'TEZTOP Premium | Obunalar',
  description: 'TEZTOP Premium orqali aqlli xarid qilish imkoniyatlari'
}

export const dynamic = 'force-dynamic'

export default async function UserSubscriptionPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile: any = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()
    profile = data
  }

  const isPro = profile?.subscription_tier === 'pro' &&
    profile?.subscription_expires_at &&
    new Date(profile.subscription_expires_at) > new Date()

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 font-heading">
          TEZTOP <span className="text-[var(--color-accent)]">Premium</span>
        </h1>
        <p className="text-lg opacity-80 leading-relaxed">
          Sun'iy intellekt (AI) yordamida xaridlaringizni yanada aqlli va tejamkor qiling. O'zingizga mos tarifni tanlang.
        </p>
      </div>

      {/* Real-time Active Subscription Card */}
      <SubscriptionStatusCard profile={profile} role="user" />

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Free Plan */}
        <div className={`card p-8 border-2 ${!isPro ? 'border-blue-500/30' : 'border-transparent'} bg-white shadow-sm`}>
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-2">Free</h2>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-bold">0 so'm</span>
              <span className="opacity-60">/oy</span>
            </div>
            <p className="opacity-70 text-sm">Oddiy xarid uchun asosiy funksiyalar</p>
          </div>

          <ul className="space-y-4 mb-8">
            <FeatureItem included>Mahsulot qidirish va solishtirish</FeatureItem>
            <FeatureItem included>Yaqin do'konlarni ko'rish</FeatureItem>
            <FeatureItem included>Basic AI tavsiyalari</FeatureItem>
            <FeatureItem included>Sevimli mahsulot/do'konlarni saqlash</FeatureItem>
            <FeatureItem>AI Shopping Assistant (Pro)</FeatureItem>
            <FeatureItem>Smart Shopping List (Pro)</FeatureItem>
            <FeatureItem>Budget Optimizer (Pro)</FeatureItem>
            <FeatureItem>Smart Price Alerts (Pro)</FeatureItem>
          </ul>

          {!isPro ? (
            <button className="w-full py-3.5 px-6 rounded-full font-bold text-white bg-blue-600 shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 cursor-default">
              <Check className="w-5 h-5" />
              Joriy tarif
            </button>
          ) : (
            <span className="block text-center py-3 px-6 rounded-full text-xs font-semibold opacity-60 bg-black/5">
              Standart versiya
            </span>
          )}
        </div>

        {/* Premium Plan */}
        <div className={`card p-8 border-2 border-[var(--color-accent)] relative overflow-hidden bg-white shadow-md ${isPro ? 'ring-2 ring-[var(--color-accent)] ring-offset-2' : ''}`}>
          <div className="absolute top-0 right-0 bg-[var(--color-accent)] text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
            {isPro ? "FAOL TARIF" : "ENG ZARUR"}
          </div>
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <Crown className="w-6 h-6 text-[var(--color-accent)]" />
              <h2 className="text-2xl font-bold">Premium</h2>
            </div>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-bold">49 000 so'm</span>
              <span className="opacity-60">/oy</span>
            </div>
            <p className="opacity-70 text-sm">Barcha premium AI funksiyalar</p>
          </div>

          <ul className="space-y-4 mb-8">
            <FeatureItem included>Free tarifdagi barcha imkoniyatlar</FeatureItem>
            <FeatureItem included highlight>🤖 AI Shopping Assistant</FeatureItem>
            <FeatureItem included highlight>🛒 Smart Shopping List</FeatureItem>
            <FeatureItem included highlight>💰 Budget Optimizer</FeatureItem>
            <FeatureItem included highlight>🔔 Smart Price Alerts</FeatureItem>
            <FeatureItem included highlight>🎯 Shaxsiy xarid takliflari</FeatureItem>
          </ul>

          {isPro ? (
            <Link
              href="/premium"
              className="w-full py-3.5 px-6 rounded-full font-bold text-white bg-blue-600 shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              Joriy tarif (Pro Xizmatlarga O'tish)
            </Link>
          ) : (
            <a 
              href="#promocode"
              className="w-full btn-primary text-center justify-center py-3.5 font-bold shadow-md"
            >
              Promokod orqali ochish
            </a>
          )}
        </div>
      </div>
      
      <PromocodeInput role="user" />
    </div>
  )
}

function FeatureItem({ children, included = false, highlight = false }: { children: React.ReactNode, included?: boolean, highlight?: boolean }) {
  return (
    <li className={`flex items-start gap-3 ${included ? (highlight ? 'text-[var(--color-accent)] font-medium' : '') : 'opacity-50'}`}>
      {included ? (
        <Check className="w-5 h-5 mt-0.5 shrink-0" />
      ) : (
        <X className="w-5 h-5 mt-0.5 shrink-0" />
      )}
      <span>{children}</span>
    </li>
  )
}
