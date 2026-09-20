'use client'

import { useState, useEffect, useCallback, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Search, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import Link from 'next/link'
import { calculateAIScore, getScoreColor } from '@/lib/ai/score'
import { calculateDistance } from '@/lib/utils/distance'
import { isActiveCategory } from '@/lib/utils/categories'
import type { Product, Review } from '@/types/database'

import { useLanguage } from '@/lib/i18n/LanguageContext'

function SearchContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const supabase = createClient()
  const { t } = useLanguage()

  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [products, setProducts] = useState<(Product & { store: { name: string }; images: { image_url: string; is_primary: boolean }[]; reviews: Review[]; ai_score: number; distance_km?: number | null })[]>([])
  const [categories, setCategories] = useState<{ id: string; name: string; name_uz: string; slug: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '')
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'ai_score')

  const [aiRecommendation, setAiRecommendation] = useState<{ topProductId: string | null, aiReasoning: string, scoreMap: Record<string, number> } | null>(null)

  const formatPrice = (price: number) => new Intl.NumberFormat('uz-UZ').format(price) + " so'm"

  const [aiStatus, setAiStatus] = useState(t('search.status.analyzing' as any) || "Barcha do'konlar tahlil qilinmoqda...")

  const [userLocation, setUserLocation] = useState<{lat: number, lon: number} | null>(null)

  // Fetch categories and user location
  useEffect(() => {
    supabase.from('categories').select('id, name, name_uz, slug').in('slug', ['clothing', 'electronics', 'phones-tablets']).order('name').then(({ data }) => {
      if (data) setCategories(data)
    })
    
    // Fetch user location
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        supabase.from('profiles').select('latitude, longitude').eq('id', user.id).single().then(({ data }) => {
          if (data?.latitude && data?.longitude) {
            setUserLocation({ lat: data.latitude, lon: data.longitude })
          }
        })
      }
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // AI Loading Animation
  useEffect(() => {
    if (!loading) return

    const statuses = [
      t('search.status.analyzing' as any) || "Barcha do'konlar tahlil qilinmoqda...",
      t('search.status.comparing' as any) || "Narx va reytinglar solishtirilmoqda...",
      t('search.status.distances' as any) || "Masofalar hisoblanmoqda...",
      t('search.status.preparing' as any) || "Natijalar tayyorlanmoqda..."
    ]
    let i = 0
    setAiStatus(statuses[0])

    const interval = setInterval(() => {
      i = (i + 1) % statuses.length
      setAiStatus(statuses[i])
    }, 800)

    return () => clearInterval(interval)
  }, [loading])

  const searchProducts = useCallback(async () => {
    // Return empty if no query or category selected
    if (!query.trim() && !selectedCategory) {
      setProducts([])
      setAiRecommendation(null)
      setLoading(false)
      return
    }

    setLoading(true)
    
    // Enhanced search: search across name, description, brand, and tags
    if (query) {
      const searchTerm = query.trim().toLowerCase()
      const words = searchTerm.split(/\s+/).filter(Boolean)
      
      // Build OR filter for multi-column search
      // Search in: name, description, brand, model, and tags array
      const orFilters = [
        `name.ilike.%${searchTerm}%`,
        `description.ilike.%${searchTerm}%`,
        `brand.ilike.%${searchTerm}%`,
        `model.ilike.%${searchTerm}%`,
        // Also search individual words in name for partial matches
        ...words.map(w => `name.ilike.%${w}%`),
        ...words.map(w => `brand.ilike.%${w}%`),
      ].join(',')
      
      let queryBuilder = supabase
        .from('products')
        .select('*, store:stores(name, latitude, longitude), images:product_images(image_url, is_primary), reviews(*)')
        .eq('is_available', true)
        .eq('is_approved', true)
        .or(orFilters)

      if (selectedCategory) {
        const cat = categories.find(c => c.slug === selectedCategory)
        if (cat) {
          queryBuilder = queryBuilder.eq('category_id', cat.id)
        }
      }

      const { data: orData } = await queryBuilder.limit(50)
      
      // Also search in tags array using cs (contains) operator
      let tagResults: any[] = []
      try {
        const { data: tagData } = await supabase
          .from('products')
          .select('*, store:stores(name, latitude, longitude), images:product_images(image_url, is_primary), reviews(*)')
          .eq('is_available', true)
          .eq('is_approved', true)
          .overlaps('tags', words)
          .limit(20)
        
        if (tagData) tagResults = tagData
      } catch (e) {
        // tags column may not exist yet, silently ignore
      }
      
      // Merge and deduplicate results
      const allResults = [...(orData || [])]
      const existingIds = new Set(allResults.map(p => p.id))
      for (const p of tagResults) {
        if (!existingIds.has(p.id)) {
          allResults.push(p)
          existingIds.add(p.id)
        }
      }
      
      var data = allResults.length > 0 ? allResults : null
    } else {
      // Category-only search (no query text)
      let queryBuilder = supabase
        .from('products')
        .select('*, store:stores(name, latitude, longitude), images:product_images(image_url, is_primary), reviews(*)')
        .eq('is_available', true)
        .eq('is_approved', true)

      if (selectedCategory) {
        const cat = categories.find(c => c.slug === selectedCategory)
        if (cat) {
          queryBuilder = queryBuilder.eq('category_id', cat.id)
        }
      }

      const { data: catData } = await queryBuilder.limit(50)
      var data = catData && catData.length > 0 ? catData : null
    }

    if (data && data.length > 0) {
      try {
        const res = await fetch('/api/ai/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: query || selectedCategory, products: data })
        })

        if (res.ok) {
          const aiData = await res.json()
          setAiRecommendation(aiData)

          const withScores = data.map((p: any) => {
            let dist: number | null = null
            if (userLocation && p.store?.latitude && p.store?.longitude) {
              dist = calculateDistance(userLocation.lat, userLocation.lon, p.store.latitude, p.store.longitude)
            }
            
            // Use Gemini score if available, otherwise fallback
            const basicScore = calculateAIScore(p, p.reviews || [], [], 10000000, dist).total
            const finalScore = aiData.scoreMap?.[p.id] || basicScore

            return { ...p, ai_score: finalScore, distance_km: dist }
          })

          // Sort
          switch (sortBy) {
            case 'price_low':
              withScores.sort((a, b) => a.price - b.price)
              break
            case 'price_high':
              withScores.sort((a, b) => b.price - a.price)
              break
            case 'trending':
              withScores.sort((a, b) => b.views_count - a.views_count)
              break
            default:
              withScores.sort((a, b) => b.ai_score - a.ai_score)
          }

          setProducts(withScores as typeof products)
        }
      } catch (e) {
        console.error(e)
        // Fallback to basic scoring
        const withScores = data.map((p: any) => {
          let dist: number | null = null
          if (userLocation && p.store?.latitude && p.store?.longitude) {
            dist = calculateDistance(userLocation.lat, userLocation.lon, p.store.latitude, p.store.longitude)
          }
          const score = calculateAIScore(p, p.reviews || [], [], 10000000, dist)
          return { ...p, ai_score: score.total, distance_km: dist }
        })
        
        switch (sortBy) {
          case 'price_low':
            withScores.sort((a, b) => a.price - b.price)
            break
          case 'price_high':
            withScores.sort((a, b) => b.price - a.price)
            break
          case 'trending':
            withScores.sort((a, b) => b.views_count - a.views_count)
            break
          default:
            withScores.sort((a, b) => b.ai_score - a.ai_score)
        }
        setProducts(withScores as typeof products)
      }
    } else {
      setProducts([])
      setAiRecommendation(null)
    }
    setLoading(false)
  }, [query, selectedCategory, sortBy, categories, userLocation]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    searchProducts()
  }, [searchProducts])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query) params.set('q', query)
    if (selectedCategory) params.set('category', selectedCategory)
    if (sortBy) params.set('sort', sortBy)
    router.push(`/search?${params.toString()}`)
    searchProducts()
  }

  return (
    <>
      {/* Search bar */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 opacity-40" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input pl-12 py-4 rounded-2xl"
              placeholder={t('search.placeholder' as any) || 'Masalan: "yaxshi quloqchin"'}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="p-4 rounded-2xl border transition-all hover:border-[var(--color-accent)]"
            style={{ borderColor: 'var(--color-border)', background: 'var(--color-bg-card)' }}
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>
      </form>

      {/* Filters */}
      {showFilters && (
        <div className="card mb-6 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">{t('search.sort' as any) || 'Filterlar'}</h3>
            <button onClick={() => setShowFilters(false)}>
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mb-4">
            <label className="label">{t('home.categories' as any) || 'Kategoriya'}</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="input"
            >
              <option value="">{t('search.all' as any) || 'Barchasi'}</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.slug} disabled={!isActiveCategory(cat.slug || '')}>
                  {t(`category.${cat.slug}` as any) || cat.name_uz || cat.name}
                  {!isActiveCategory(cat.slug || '') ? " (Yaqinda)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">{t('search.sort' as any) || 'Saralash'}</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input"
            >
              <option value="ai_score">{t('search.sort.ai' as any) || "AI tavsiyasi bo'yicha"}</option>
              <option value="price_low">{t('search.sort.cheap' as any) || 'Narx: arzon → qimmat'}</option>
              <option value="price_high">{t('search.sort.expensive' as any) || 'Narx: qimmat → arzon'}</option>
              <option value="trending">{t('home.trending' as any) || 'Ommabop'}</option>
            </select>
          </div>
        </div>
      )}

      {!query && !selectedCategory ? (
        <div className="card text-center py-16 flex flex-col items-center justify-center bg-gray-50 border-dashed">
          <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mb-4">
            <Search className="w-8 h-8 opacity-40" />
          </div>
          <p className="font-bold text-lg mb-1">{t('home.hero.title' as any) || 'Nimani qidiryapsiz?'}</p>
          <p className="text-sm opacity-60 max-w-sm mx-auto">{t('search.noResultsDesc' as any) || "Qidiruv maydoniga so'z kiriting yoki toifalardan birini tanlang."}</p>
        </div>
      ) : (
        <>
          {/* Results count */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm opacity-60">
              {!loading && t('search.resultsCount' as any)?.replace('{}', products.length.toString())}
            </p>
          </div>

          {/* AI Recommendation Card */}
          {!loading && aiRecommendation && aiRecommendation.topProductId && products.length > 0 && sortBy === 'ai_score' && (
            <div className="mb-8 card border-2 border-[var(--color-accent)]/30 bg-[var(--color-accent)]/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Sparkles className="w-24 h-24" style={{ color: 'var(--color-accent)' }} />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
                  <h3 className="font-bold" style={{ color: 'var(--color-accent)' }}>AI Tavsiyasi</h3>
                </div>
                <p className="text-sm font-medium opacity-80 leading-relaxed max-w-3xl">
                  {aiRecommendation.aiReasoning}
                </p>
              </div>
            </div>
          )}

          {/* Results grid */}
          {products.length > 0 && !loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-10">
              {products.map((product) => {
                const primaryImage = product.images?.find(i => i.is_primary)?.image_url || product.images?.[0]?.image_url

                return (
                  <Link key={product.id} href={`/products/${product.id}`} className="card p-0 overflow-hidden group">
                    <div className="aspect-square bg-gray-100 relative overflow-hidden">
                      {primaryImage ? (
                        <img src={primaryImage} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl opacity-20">📦</div>
                      )}
                      {product.discount_percent > 0 && (
                        <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-lg">
                          -{product.discount_percent}%
                        </span>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-xs opacity-50 mb-1">{product.store?.name}</p>
                      <h3 className="text-sm font-semibold leading-tight mb-2 line-clamp-2">{product.name}</h3>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">{formatPrice(product.price)}</span>
                      </div>
                      {(product as any).distance_km !== null && (product as any).distance_km !== undefined && (
                        <p className="text-[10px] text-green-600 font-semibold mt-1 bg-green-50 w-fit px-1.5 py-0.5 rounded">
                          {t('home.distance' as any)?.replace('{}', ((product as any).distance_km).toFixed(1))}
                        </p>
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : loading ? (
            <div className="card text-center py-16 flex flex-col items-center justify-center border border-[var(--color-accent)]/20 shadow-lg">
              <Sparkles className="w-10 h-10 text-[var(--color-accent)] animate-pulse mb-6" />
              <p className="font-bold text-lg mb-2">{aiStatus}</p>
              <div className="w-48 h-1 bg-gray-200 rounded-full overflow-hidden mx-auto">
                <div className="h-full bg-[var(--color-accent)] animate-[progress_1s_ease-in-out_infinite]" style={{ width: '50%' }}></div>
              </div>
            </div>
          ) : (
            <div className="card text-center py-16 flex flex-col items-center justify-center bg-gray-50 border-dashed">
              <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center mb-4">
                <Search className="w-8 h-8 opacity-40" />
              </div>
              <p className="font-bold text-lg mb-1">{t('search.noResults' as any) || 'Hech narsa topilmadi'}</p>
              <p className="text-sm opacity-60 max-w-sm mx-auto">{t('search.noResultsDesc' as any) || "Boshqa so'z bilan qidirib ko'ring yoki toifalardan tanlang"}</p>
              <button onClick={() => { setQuery(''); setSelectedCategory(''); }} className="mt-6 btn-primary">
                {t('nav.home' as any) || 'Bosh sahifaga qaytish'}
              </button>
            </div>
          )}
        </>
      )}
    </>
  )
}

export default function SearchPage() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-12 md:pt-20 pb-12">
      <Suspense fallback={<div className="text-center py-20 opacity-60">{"Yuklanmoqda..."}</div>}>
        <SearchContent />
      </Suspense>
    </div>
  )
}
