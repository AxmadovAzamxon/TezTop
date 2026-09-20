'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Heart, MapPin, Store, Shield, Sparkles, Star, ChevronLeft, ChevronRight, Truck } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import { calculateAIScore, getScoreColor, getScoreLabel } from '@/lib/ai/score'
import type { Review } from '@/types/database'

import { useLanguage } from '@/lib/i18n/LanguageContext'

/* eslint-disable @typescript-eslint/no-explicit-any */

export default function ProductDetailClient({
  product,
  storeReviews,
  userId,
  initialFavorited,
  distanceKm,
}: {
  product: any
  storeReviews: any[]
  userId?: string
  initialFavorited: boolean
  distanceKm?: number | null
}) {
  const { t } = useLanguage()
  const [favorited, setFavorited] = useState(initialFavorited)
  const [currentImage, setCurrentImage] = useState(0)
  
  // Report store modal state
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [isSubmittingReport, setIsSubmittingReport] = useState(false)
  
  // Review forms state
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)

  const router = useRouter()
  const supabase = createClient()

  const images = product.images || []
  const reviews: Review[] = product.reviews || []
  const store = product.store
  const avgRating = reviews.length > 0 ? reviews.reduce((s: number, r: Review) => s + r.rating, 0) / reviews.length : 0
  const avgStoreRating = storeReviews.length > 0 ? storeReviews.reduce((s, r) => s + r.rating, 0) / storeReviews.length : 0
  
  const scoreBreakdown = calculateAIScore(product, reviews, storeReviews, product.price * 2)
  const aiScore = scoreBreakdown.total
  const scoreColor = getScoreColor(aiScore)
  const scoreLabel = getScoreLabel(aiScore)

  const discountedPrice = product.discount_percent > 0
    ? product.price * (1 - product.discount_percent / 100)
    : product.price

  const formatPrice = (price: number) => new Intl.NumberFormat('uz-UZ').format(Math.round(price)) + " so'm"

  const toggleFavorite = async () => {
    if (!userId) {
      toast.error('Tizimga kiring')
      return
    }
    if (favorited) {
      await supabase.from('favorites').delete().eq('user_id', userId).eq('product_id', product.id)
    } else {
      await supabase.from('favorites').insert({ user_id: userId, product_id: product.id })
    }
    setFavorited(!favorited)
  }

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return toast.error("Tizimga kiring")
    setIsSubmittingReview(true)
    const { error } = await supabase.from('reviews').insert({
      product_id: product.id,
      user_id: userId,
      rating: reviewForm.rating,
      comment: reviewForm.comment
    })
    setIsSubmittingReview(false)
    if (error) toast.error(error.message)
    else {
      toast.success("Saqlandi")
      setReviewForm({ rating: 5, comment: '' })
      router.refresh()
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
      {/* Back button */}
      <button onClick={() => router.back()} className="flex items-center gap-1 text-sm opacity-60 hover:opacity-100 mb-4 transition-opacity">
        <ChevronLeft className="w-4 h-4" /> {t('common.back' as any) || 'Orqaga'}
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Image gallery */}
        <div>
          <div className="aspect-square rounded-2xl bg-gray-100 relative overflow-hidden mb-3">
            {images.length > 0 ? (
              <img
                src={images[currentImage]?.image_url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl opacity-20">📦</div>
            )}

            {/* Favorite button */}
            <button
              onClick={toggleFavorite}
              className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center shadow-lg transition-transform hover:scale-110"
            >
              <Heart className={`w-5 h-5 ${favorited ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
            </button>

            {/* Navigation arrows */}
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentImage(Math.max(0, currentImage - 1))}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentImage(Math.min(images.length - 1, currentImage + 1))}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img: any, i: number) => (
                <button
                  key={i}
                  onClick={() => setCurrentImage(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                    i === currentImage ? 'border-[var(--color-accent)]' : 'border-transparent opacity-60'
                  }`}
                >
                  <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product info */}
        {/* Product info - Sticky */}
        <div className="relative">
          <div className="sticky top-24">
            <p className="text-sm opacity-50 mb-2 font-medium tracking-wide uppercase">{product.brand} {product.model && `· ${product.model}`}</p>
            <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map(n => (
                  <Star key={n} className={`w-4 h-4 ${n <= Math.round(avgRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                ))}
              </div>
              <span className="text-sm font-semibold opacity-80">{avgRating.toFixed(1)} ({reviews.length} sharh)</span>
            </div>

            {/* Price and Stock */}
            <div className="mb-8">
              {product.discount_percent > 0 ? (
                <div className="flex items-center gap-4">
                  <span className="text-4xl font-black tracking-tight" style={{ color: 'var(--color-accent)' }}>
                    {formatPrice(discountedPrice)}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-sm line-through opacity-40 font-semibold">{formatPrice(product.price)}</span>
                    <span className="text-red-500 font-bold text-sm">
                      {product.discount_percent}% chegirma
                    </span>
                  </div>
                </div>
              ) : (
                <span className="text-4xl font-black tracking-tight">{formatPrice(product.price)}</span>
              )}
              
              <div className="mt-4 flex flex-wrap gap-2 items-center">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${product.stock_count > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {product.stock_count > 0 ? `Omborda: ${product.stock_count} ta qoldi` : "Sotuvda qolmagan"}
                </span>
                
                {distanceKm !== undefined && distanceKm !== null && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold bg-blue-50 text-blue-700">
                    <MapPin className="w-3.5 h-3.5" /> Sizdan {distanceKm.toFixed(1)} km masofada
                  </span>
                )}
              </div>
            </div>

            {/* Specs */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="mb-8">
                <h3 className="font-bold mb-4 flex items-center gap-2 text-lg tracking-tight">
                  <Shield className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
                  Asosiy xususiyatlar
                </h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                  {Object.entries(product.specifications).slice(0, 4).map(([key, value]) => (
                    <div key={key} className="flex flex-col py-2 px-3 rounded-xl bg-gray-50 border border-gray-100">
                      <span className="text-xs opacity-50 uppercase font-bold tracking-wider mb-1">{key}</span>
                      <span className="text-sm font-semibold text-gray-800">{value as string}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Store & CTA */}
            <div className="flex flex-col gap-4 mt-8 pt-8 border-t border-gray-100">
              <Link href={`/store/${store?.id}`} className="flex items-center justify-between mb-2 group transition-transform hover:-translate-y-0.5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent)]/10 flex items-center justify-center overflow-hidden border border-[var(--color-accent)]/20 shadow-sm">
                    {store?.logo_url ? (
                      <img src={store.logo_url} alt={store.name} className="w-full h-full object-cover" />
                    ) : (
                      <Store className="w-6 h-6" style={{ color: 'var(--color-accent)' }} />
                    )}
                  </div>
                  <div>
                    <p className="font-bold flex items-center gap-2 group-hover:text-[var(--color-accent)] transition-colors">
                      {store?.name}
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                        {avgStoreRating.toFixed(1)}
                      </span>
                    </p>
                    <div className="flex flex-col gap-1 mt-1">
                      <p className="text-xs opacity-80 flex items-start gap-1.5 font-medium">
                        <MapPin className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" /> 
                        <span>{store?.address || "Manzil kiritilmagan"}</span>
                      </p>
                      <p className="text-xs opacity-80 flex items-center gap-1.5 font-medium">
                        <Truck className="w-3.5 h-3.5 flex-shrink-0" /> 
                        <span className={store?.delivery_available ? "text-green-600 font-bold" : ""}>
                          {store?.delivery_available ? 'Yetkazib berish mavjud' : 'Yetkazib berish yo\'q'}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 opacity-40 group-hover:opacity-100 transition-opacity text-[var(--color-accent)]" />
              </Link>

              {/* Simplified Store Contact */}

              <div className="flex gap-3">
                <a 
                  href={`tel:${store?.phone || '+998901234567'}`}
                  className="flex-1 py-4 text-center rounded-2xl font-bold text-white shadow-lg transition-transform hover:scale-105 active:scale-95 bg-[var(--color-accent)] block"
                >
                  Sotuvchi bilan bog'lanish
                </a>
              </div>

              <div className="mt-2 text-center">
                <button 
                  onClick={() => setIsReportModalOpen(true)}
                  className="text-xs font-semibold text-red-500 opacity-70 hover:opacity-100 transition-opacity flex items-center justify-center gap-1 w-full py-2"
                >
                  Do'kon ustidan shikoyat qilish
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold" style={{ fontFamily: 'var(--font-heading)' }}>
            Sharhlar ({reviews.length})
          </h2>
        </div>

        {/* Product Review Form */}
        <form onSubmit={submitReview} className="card mb-6">
          <p className="font-bold mb-3">O'z fikringizni bildiring</p>
          <div className="flex gap-2 mb-4">
            {[1, 2, 3, 4, 5].map(n => (
              <button
                key={n}
                type="button"
                onClick={() => setReviewForm({ ...reviewForm, rating: n })}
                className="focus:outline-none"
              >
                <Star className={`w-6 h-6 ${n <= reviewForm.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <textarea
              placeholder="Mahsulot haqida fikringiz..."
              className="input min-h-[100px] resize-y"
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
            />
            <button type="submit" disabled={isSubmittingReview} className="btn-primary self-end">
              Sharh qoldirish
            </button>
          </div>
        </form>

        {reviews.length > 0 ? (
          <div className="space-y-4">
            {reviews.map((review: any) => (
              <div key={review.id} className="card">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center text-xs font-bold" style={{ color: 'var(--color-accent)' }}>
                      {review.user?.full_name?.[0] || '?'}
                    </div>
                    <span className="text-sm font-medium">{review.user?.full_name || 'Anonim'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map(n => (
                      <Star key={n} className={`w-3 h-3 ${n <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                    ))}
                  </div>
                </div>
                {review.comment && <p className="text-sm opacity-70 mt-2">{review.comment}</p>}
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-8">
            <p className="opacity-60">Hali sharhlar yo&apos;q. Birinchi bo'lib sharh qoldiring!</p>
          </div>
        )}
      </section>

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
