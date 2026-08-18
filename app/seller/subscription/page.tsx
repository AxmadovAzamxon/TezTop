import { Check, X, Crown, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import PromocodeInput from '@/components/subscription/PromocodeInput'

export const metadata = {
  title: 'TEZTOP Business Pro | Sotuvchi Obunalari',
  description: 'Sotuvchilar uchun TEZTOP Pro orqali biznesingizni rivojlantiring'
}

export default function SellerSubscriptionPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="text-4xl md:text-5xl font-bold mb-6 font-heading">
          TEZTOP <span className="text-blue-600">Business Pro</span>
        </h1>
        <p className="text-lg opacity-80 leading-relaxed">
          AI yordamida do'koningiz savdosini oshiring, raqobatchilarni o'rganing va mijozlar talabini oldindan biling.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Free Plan */}
        <div className="card p-8 border-2 border-transparent">
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-2">Seller Free</h2>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-bold">0 so'm</span>
              <span className="opacity-60">/oy</span>
            </div>
            <p className="opacity-70 text-sm">Savdoni boshlash uchun asosiy imkoniyatlar</p>
          </div>

          <ul className="space-y-4 mb-8">
            <FeatureItem included>Do'kon ochish va boshqarish</FeatureItem>
            <FeatureItem included>Mahsulotlar qo'shish (cheksiz)</FeatureItem>
            <FeatureItem included>Platforma qidiruvida ko'rinish</FeatureItem>
            <FeatureItem>Business Analytics (Pro)</FeatureItem>
            <FeatureItem>Price Intelligence (Pro)</FeatureItem>
            <FeatureItem>AI Business Assistant (Pro)</FeatureItem>
            <FeatureItem>Business Insights (Pro)</FeatureItem>
          </ul>

          <button className="w-full py-3.5 px-6 rounded-full font-bold text-white bg-blue-600 shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2 cursor-default">
            <Check className="w-5 h-5" />
            Joriy tarif
          </button>
        </div>

        {/* Pro Plan */}
        <div className="card p-8 border-2 border-blue-600 relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            TOP TANLOV
          </div>
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <Crown className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold">Business Pro</h2>
            </div>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-bold">149 000 so'm</span>
              <span className="opacity-60">/oy</span>
            </div>
            <p className="opacity-70 text-sm">Biznesni tahlil va AI yordamida rivojlantirish</p>
          </div>

          <ul className="space-y-4 mb-8">
            <FeatureItem included>Free tarifdagi barcha imkoniyatlar</FeatureItem>
            <FeatureItem included highlight>📊 Kengaytirilgan Biznes Analitika</FeatureItem>
            <FeatureItem included highlight>💰 Price Intelligence (Narx tahlili)</FeatureItem>
            <FeatureItem included highlight>🤖 AI Business Assistant</FeatureItem>
            <FeatureItem included highlight>📈 Trend va Talab o'zgarishlari</FeatureItem>
          </ul>

          <button 
            className="w-full btn-primary opacity-50 cursor-not-allowed bg-blue-600" 
            disabled
            title="To'lov tizimlari yaqinda ishga tushadi"
          >
            Yaqinda qo'shiladi
          </button>
        </div>
      </div>
      
      <PromocodeInput role="seller" />
    </div>
  )
}

function FeatureItem({ children, included = false, highlight = false }: { children: React.ReactNode, included?: boolean, highlight?: boolean }) {
  return (
    <li className={`flex items-start gap-3 ${included ? (highlight ? 'text-blue-600 font-medium' : '') : 'opacity-50'}`}>
      {included ? (
        <Check className="w-5 h-5 mt-0.5 shrink-0" />
      ) : (
        <X className="w-5 h-5 mt-0.5 shrink-0" />
      )}
      <span>{children}</span>
    </li>
  )
}
