'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Store, MapPin, Phone, Clock, Star, Shield, ChevronLeft, Truck } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import ProductGrid from '@/components/user/ProductGrid'
import type { Product } from '@/types/database'
import { useLanguage } from '@/lib/i18n/LanguageContext'

/* eslint-disable @typescript-eslint/no-explicit-any */

export default function StoreClient({
  store,
  products,
  storeReviews,
  userId,
}: {
  store: any
  products: any[]
  storeReviews: any[]
  userId?: string
}) {
  const { t } = useLanguage()
  const router = useRouter()
  const supabase = createClient()
  
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [isSubmittingReport, setIsSubmittingReport] = useState(false)

  const avgStoreRating = storeReviews.length > 0 
    ? storeReviews.reduce((s, r) => s + r.rating, 0) / storeReviews.length 
    : 0

  let parsedHours = ''
  if (store.working_hours) {
    if (typeof store.working_hours === 'string') {
      parsedHours = store.working_hours
    } else if (store.working_hours.text) {
      parsedHours = store.working_hours.text
    } else {
      parsedHours = Object.entries(store.working_hours).map(([k, v]) => `${k}: ${v}`).join(', ')
    }
  }

  const submitStoreReport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return toast.error("Tizimga kiring")
    if (!reportReason.trim()) return toast.error("Sababini kiriting")
    
    setIsSubmittingReport(true)
    const { error } = await supabase.from('deletion_requests').insert({
      store_id: store.id,
      user_id: userId,
      reason: reportReason,
      status: 'pending'
    })
    setIsSubmittingReport(false)
    
    if (error) {
      toast.error(error.message)
    } else {
      toast.success("Shikoyatingiz qabul qilindi. Adminga yuborildi.")
      setIsReportModalOpen(false)
      setReportReason('')
    }
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-4 md:pt-8 pb-10">
      <button onClick={() => router.back()} className="flex items-center gap-1 text-sm opacity-60 hover:opacity-100 mb-6 transition-opacity">
        <ChevronLeft className="w-4 h-4" /> {t('common.back' as any) || 'Orqaga'}
      </button>

      {/* Store Header Info */}
      <div className="card mb-10 overflow-hidden relative border-none shadow-xl bg-gradient-to-br from-white to-gray-50/50">
        <div className="flex flex-col md:flex-row gap-8 items-start relative z-10">
          <div className="w-32 h-32 md:w-48 md:h-48 rounded-3xl bg-white shadow-md flex items-center justify-center overflow-hidden border border-gray-100 flex-shrink-0">
            {store.logo_url ? (
              <img src={store.logo_url} alt={store.name} className="w-full h-full object-cover" />
            ) : (
              <Store className="w-16 h-16 opacity-20" />
            )}
          </div>
          
          <div className="flex-1 w-full">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2 flex items-center gap-3" style={{ fontFamily: 'var(--font-heading)' }}>
                  {store.name}
                  {store.is_verified && (
                    <span title="Tasdiqlangan do'kon"><Shield className="w-6 h-6 text-blue-500 fill-blue-500/20" /></span>
                  )}
                </h1>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-bold flex items-center gap-1.5">
                    <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                    {avgStoreRating.toFixed(1)} reyting ({storeReviews.length} sharh)
                  </span>
                  <span className="text-sm font-semibold opacity-60">
                    Sotuvchi: {store.seller?.full_name || 'Noma\'lum'}
                  </span>
                </div>
              </div>

              {store.phone && (
                <a 
                  href={`tel:${store.phone}`}
                  className="btn-primary whitespace-nowrap shadow-lg hover:shadow-xl transition-shadow"
                >
                  <Phone className="w-4 h-4" /> Qo'ng'iroq qilish
                </a>
              )}
            </div>

            {store.description && (
              <p className="opacity-80 mb-6 leading-relaxed max-w-3xl">
                {store.description}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {store.address && (
                <div className="flex gap-3 p-4 rounded-2xl bg-white shadow-sm border border-gray-100">
                  <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider opacity-50 mb-0.5">Manzil</p>
                    <p className="text-sm font-medium">{store.address}</p>
                  </div>
                </div>
              )}

              {parsedHours && (
                <div className="flex gap-3 p-4 rounded-2xl bg-white shadow-sm border border-gray-100">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider opacity-50 mb-0.5">Ish vaqti</p>
                    <p className="text-sm font-medium whitespace-pre-line">{parsedHours}</p>
                  </div>
                </div>
              )}
              
              <div className="flex gap-3 p-4 rounded-2xl bg-white shadow-sm border border-gray-100">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${store.delivery_available ? 'bg-green-500/10' : 'bg-gray-100'}`}>
                  <Truck className={`w-5 h-5 ${store.delivery_available ? 'text-green-600' : 'text-gray-400'}`} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider opacity-50 mb-0.5">Yetkazib berish</p>
                  <p className={`text-sm font-medium ${store.delivery_available ? 'text-green-700' : 'opacity-70'}`}>
                    {store.delivery_available ? 'Mavjud' : 'Mavjud emas'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button 
                onClick={() => setIsReportModalOpen(true)}
                className="text-xs font-semibold text-red-500 opacity-60 hover:opacity-100 transition-opacity"
              >
                Do'kon ustidan shikoyat qilish
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Store Products */}
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
          Do'kon mahsulotlari <span className="opacity-40 text-lg">({products.length})</span>
        </h2>
      </div>

      {products.length > 0 ? (
        <ProductGrid products={products} userId={userId} />
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border border-gray-100">
          <Store className="w-12 h-12 opacity-20 mx-auto mb-4" />
          <h3 className="font-bold text-lg mb-2">Hozircha mahsulotlar yo'q</h3>
          <p className="opacity-60 text-sm">Bu do'kon hali hech qanday mahsulot qo'shmagan.</p>
        </div>
      )}

      {/* Report Store Modal */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold mb-2">Do'kon ustidan shikoyat</h3>
            <p className="text-sm opacity-60 mb-4">Ushbu do'kon qoidabuzarlik qilgan bo'lsa yoki firibgarlikka yo'l qo'ygan bo'lsa, adminga shikoyat qilishingiz mumkin. Bu do'konning butunlay o'chirilishiga olib kelishi mumkin.</p>
            
            <form onSubmit={submitStoreReport}>
              <textarea 
                className="input w-full min-h-[100px] mb-4"
                placeholder="Shikoyat sababi (masalan: Aldov, yolg'on ma'lumot...)"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                required
              />
              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsReportModalOpen(false)}
                  className="flex-1 py-3 font-semibold rounded-xl bg-gray-100 text-gray-700"
                >
                  Bekor qilish
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmittingReport}
                  className="flex-1 py-3 font-semibold rounded-xl bg-red-500 text-white"
                >
                  {isSubmittingReport ? '...' : 'Yuborish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
