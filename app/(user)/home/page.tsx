import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Search, Sparkles, TrendingUp, Grid3X3, ArrowRight, Zap, ShieldCheck, Car, Heart, BookOpen, Baby, Shirt, Laptop, Tv, Armchair, Home, Utensils, Smartphone, Dumbbell, PackageX } from 'lucide-react'
import { calculateAIScore, getScoreColor } from '@/lib/ai/score'
import { calculateDistance } from '@/lib/utils/distance'
import type { Product, Review } from '@/types/database'

const getCategoryIcon = (category: any) => {
  const name = (category.name_uz || category.name || '').toLowerCase()
  let icon = 'https://api.iconify.design/noto/package.svg' // default

  if (name.includes('avto') || name.includes('moto')) icon = 'https://api.iconify.design/noto/automobile.svg'
  else if (name.includes('go\'zallik') || name.includes('gozallik') || name.includes('salomatlik')) icon = 'https://api.iconify.design/noto/lipstick.svg'
  else if (name.includes('kitob') || name.includes('talim') || name.includes('ta\'lim')) icon = 'https://api.iconify.design/noto/open-book.svg'
  else if (name.includes('bolalar')) icon = 'https://api.iconify.design/noto/teddy-bear.svg'
  else if (name.includes('kiyim') || name.includes('poyabzal')) icon = 'https://api.iconify.design/noto/t-shirt.svg'
  else if (name.includes('kompyuter') || name.includes('noutbuk')) icon = 'https://api.iconify.design/noto/laptop.svg'
  else if (name.includes('elektronika')) icon = 'https://api.iconify.design/noto/television.svg'
  else if (name.includes('mebel')) icon = 'https://api.iconify.design/noto/couch-and-lamp.svg'
  else if (name.includes('maishiy')) icon = 'https://api.iconify.design/noto/high-voltage.svg'
  else if (name.includes('oshxona')) icon = 'https://api.iconify.design/noto/pot-of-food.svg'
  else if (name.includes('telefon') || name.includes('planshet')) icon = 'https://api.iconify.design/noto/mobile-phone.svg'
  else if (name.includes('sport') || name.includes('dam olish')) icon = 'https://api.iconify.design/noto/soccer-ball.svg'
  else if (name.includes('oziq-ovqat') || name.includes('ichimlik')) icon = 'https://api.iconify.design/noto/red-apple.svg'
  else if (name.includes('uy va bog')) icon = 'https://api.iconify.design/noto/house-with-garden.svg'
  else if (name.includes('qurilish') || name.includes('ta\'mirlash')) icon = 'https://api.iconify.design/noto/hammer-and-wrench.svg'
  else if (name.includes('zargarlik') || name.includes('soat')) icon = 'https://api.iconify.design/noto/ring.svg'
  else if (name.includes('kanselyariya') || name.includes('ofis')) icon = 'https://api.iconify.design/noto/pushpin.svg'
  else if (name.includes('hayvonlar')) icon = 'https://api.iconify.design/noto/dog-face.svg'
  else if (name.includes('o\'yinchoq')) icon = 'https://api.iconify.design/noto/joystick.svg'
  else if (name.includes('sog\'liq') || name.includes('gigiyena')) icon = 'https://api.iconify.design/noto/soap.svg'
  else if (name.includes('musiqa')) icon = 'https://api.iconify.design/noto/guitar.svg'
  else if (name.includes('hobbi') || name.includes('ijod')) icon = 'https://api.iconify.design/noto/artist-palette.svg'

  return <img src={icon} alt={name} className="w-8 h-8 drop-shadow-sm transition-transform group-hover:scale-110" />
}

import { getServerLanguage } from '@/lib/i18n/server'

export default async function HomePage() {
  const supabase = await createClient()
  const { t } = await getServerLanguage()

  // Fetch categories
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('name')

  // Fetch user location for distance calculation
  const { data: { user } } = await supabase.auth.getUser()
  let userLat: number | null = null
  let userLon: number | null = null
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('latitude, longitude').eq('id', user.id).single()
    if (profile?.latitude && profile?.longitude) {
      userLat = profile.latitude
      userLon = profile.longitude
    }
  }

  // Fetch latest products with store info and reviews
  const { data: latestProducts } = await supabase
    .from('products')
    .select('*, store:stores(name, latitude, longitude), images:product_images(image_url, is_primary), reviews:reviews(*)')
    .eq('is_available', true)
    .order('created_at', { ascending: false })
    .limit(8)

  // Fetch trending (most viewed)
  const { data: trendingProducts } = await supabase
    .from('products')
    .select('*, store:stores(name, latitude, longitude), images:product_images(image_url, is_primary), reviews:reviews(*)')
    .eq('is_available', true)
    .order('views_count', { ascending: false })
    .limit(4)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('uz-UZ').format(price) + " so'm"
  }

  const quickTags = ['Blender', 'AirPods Pro', 'MacBook Air', 'Shtativ', 'Kofe mashina']

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-12 md:pt-20 pb-12">
      {/* Search Hero Box */}
      <div className="mb-12 rounded-[24px] p-6 sm:p-10 relative overflow-hidden bg-white border border-[var(--color-border)] shadow-sm">
        {/* Decorative elements */}
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[var(--color-accent)]/5 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-fuchsia-500/5 blur-3xl" />

        <div className="relative z-10 max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--color-accent)]/10 text-[var(--color-accent)] mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Qidiruv</span>
          </div>

          <h1
            className="text-2xl sm:text-4xl font-bold text-[var(--color-text)] mb-4 tracking-tight"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            {t('home.hero.title')}
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-text)] opacity-70 mb-8 max-w-lg mx-auto">
            {t('home.hero.subtitle')}
          </p>

          <Link href="/search" className="block mb-6 max-w-xl mx-auto">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text)] opacity-40 group-hover:opacity-100 group-hover:text-[var(--color-accent)] transition-all" />
              <div
                className="w-full py-4 pl-12 pr-4 rounded-2xl text-sm sm:text-base text-[var(--color-text)] opacity-80 bg-[var(--color-bg-muted)] border border-[var(--color-border)] transition-all group-hover:bg-white group-hover:border-[var(--color-accent)]/50 group-hover:shadow-[0_0_0_4px_rgba(115,66,226,0.1)] flex items-center justify-between"
              >
                <span>{t('search.placeholder')}</span>
                <span className="hidden sm:inline-flex items-center gap-1 text-xs font-bold bg-[var(--color-accent)] text-white px-3 py-1.5 rounded-xl shadow-md">
                  {t('search.button')} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </Link>

          {/* Quick search tags */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-[var(--color-text)] opacity-50 font-medium mr-1">Ommabop:</span>
            {quickTags.map((tag) => (
              <Link
                key={tag}
                href={`/search?q=${encodeURIComponent(tag)}`}
                className="px-3 py-1.5 rounded-full bg-[var(--color-bg-muted)] text-[var(--color-text)] opacity-80 hover:bg-[var(--color-accent)] hover:text-white hover:opacity-100 transition-colors"
              >
                {tag}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
            <Grid3X3 className="w-5 h-5 text-[var(--color-accent)]" />
            {t('home.categories')}
          </h2>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 sm:gap-4">
          {categories?.map((cat) => (
            <Link
              key={cat.id}
              href={`/search?category=${cat.slug}`}
              className="card flex flex-col items-center gap-2.5 p-4 text-center hover:border-[var(--color-accent)] hover:shadow-lg transition-all group"
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110"
                style={{ background: 'rgba(115, 66, 226, 0.08)' }}
              >
                {getCategoryIcon(cat)}
              </div>
              <span className="text-xs font-semibold leading-tight group-hover:text-[var(--color-accent)] transition-colors">
                {t(`category.${cat.slug}` as any) || cat.name_uz || cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Products */}
      {trendingProducts && trendingProducts.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
                <TrendingUp className="w-5 h-5 text-fuchsia-500" />
                {t('home.trending')}
              </h2>
            </div>
            <Link href="/search?sort=trending" className="text-xs font-bold flex items-center gap-1 text-[var(--color-accent)] hover:underline">
               <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {trendingProducts.map((product: Record<string, unknown>) => {
              const p = product as unknown as Product & { store: { name: string, latitude: number, longitude: number }; images: Array<{ image_url: string; is_primary: boolean }>; reviews: Review[] }
              const primaryImage = p.images?.find(i => i.is_primary)?.image_url || p.images?.[0]?.image_url
              
              let dist: number | null = null
              if (userLat && userLon && p.store?.latitude && p.store?.longitude) {
                dist = calculateDistance(userLat, userLon, p.store.latitude, p.store.longitude)
              }
              const maxPrice = Math.max(...trendingProducts.map((x: any) => x.price), 1)
              const aiScore = calculateAIScore(p, p.reviews || [], [], maxPrice, dist).total

              return (
                <Link key={p.id} href={`/products/${p.id}`} className="card p-0 overflow-hidden group hover:border-[var(--color-accent)]/40 transition-all">
                  <div className="aspect-square bg-gray-100 relative overflow-hidden">
                    {primaryImage ? (
                      <img src={primaryImage} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl opacity-20">📦</div>
                    )}
                    {p.discount_percent > 0 && (
                      <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shadow-sm">
                        -{p.discount_percent}%
                      </span>
                    )}
                    <span
                      className="absolute top-2 right-2 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shadow-sm flex items-center gap-1"
                      style={{ background: getScoreColor(aiScore) }}
                    >
                      <Sparkles className="w-3 h-3" />
                      {aiScore}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <p className="text-[11px] opacity-50 font-medium mb-1 truncate">{p.store?.name}</p>
                    <h3 className="text-sm font-semibold leading-tight mb-2 line-clamp-2 group-hover:text-[var(--color-accent)] transition-colors">{p.name}</h3>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{formatPrice(p.price)}</span>
                    </div>
                    {dist !== null && (
                      <p className="text-[10px] text-green-600 font-semibold mt-1 bg-green-50 w-fit px-1.5 py-0.5 rounded">
                        Sizdan {dist.toFixed(1)} km
                      </p>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Latest Products */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
              <Zap className="w-5 h-5 text-amber-500" />
              {t('home.latest')}
            </h2>
          </div>
          <Link href="/search" className="text-xs font-bold flex items-center gap-1 text-[var(--color-accent)] hover:underline">
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {latestProducts && latestProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {latestProducts.map((product: Record<string, unknown>) => {
              const p = product as unknown as Product & { store: { name: string, latitude: number, longitude: number }; images: Array<{ image_url: string; is_primary: boolean }>; reviews: Review[] }
              const primaryImage = p.images?.find(i => i.is_primary)?.image_url || p.images?.[0]?.image_url
              
              let dist: number | null = null
              if (userLat && userLon && p.store?.latitude && p.store?.longitude) {
                dist = calculateDistance(userLat, userLon, p.store.latitude, p.store.longitude)
              }
              const maxPrice = Math.max(...latestProducts.map((x: any) => x.price), 1)
              const aiScore = calculateAIScore(p, p.reviews || [], [], maxPrice, dist).total

              return (
                <Link key={p.id} href={`/products/${p.id}`} className="card p-0 overflow-hidden group hover:border-[var(--color-accent)]/40 transition-all">
                  <div className="aspect-square bg-gray-100 relative overflow-hidden">
                    {primaryImage ? (
                      <img src={primaryImage} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-50/50">
                        <img src="https://api.iconify.design/noto/open-box.svg" alt="Empty" className="w-12 h-12 opacity-50" />
                      </div>
                    )}
                    {p.discount_percent > 0 && (
                      <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shadow-sm">
                        -{p.discount_percent}%
                      </span>
                    )}
                    <span
                      className="absolute top-2 right-2 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shadow-sm flex items-center gap-1"
                      style={{ background: getScoreColor(aiScore) }}
                    >
                      <Sparkles className="w-3 h-3" />
                      {aiScore}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <p className="text-[11px] opacity-50 font-medium mb-1 truncate">{p.store?.name}</p>
                    <h3 className="text-sm font-semibold leading-tight mb-2 line-clamp-2 group-hover:text-[var(--color-accent)] transition-colors">{p.name}</h3>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">{formatPrice(p.price)}</span>
                    </div>
                    {dist !== null && (
                      <p className="text-[10px] text-green-600 font-semibold mt-1 bg-green-50 w-fit px-1.5 py-0.5 rounded">
                        Sizdan {dist.toFixed(1)} km
                      </p>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="card text-center py-16 flex flex-col items-center">
            <img src="https://api.iconify.design/noto/package.svg" alt="Package" className="w-16 h-16 mb-4 drop-shadow-sm" />
            <p className="font-semibold mb-1">Hozircha mahsulotlar yo&apos;q</p>
            <p className="text-xs opacity-60">Sotuvchilar yangi mahsulotlar qo&apos;shganda bu yerda ko&apos;rinadi</p>
          </div>
        )}
      </section>

      {/* Trust banner */}
      <div className="card p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border-2" style={{ borderColor: 'rgba(115, 66, 226, 0.15)', background: 'rgba(115, 66, 226, 0.03)' }}>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent)]/10 flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-6 h-6 text-[var(--color-accent)]" />
          </div>
          <div>
            <h3 className="font-bold text-base">TEZTOP Garov va Kafolat Tizimi</h3>
            <p className="text-xs opacity-70">Barcha do&apos;konlar va mahsulotlar reytingi AI tomonidan obyektiv baholanadi.</p>
          </div>
        </div>
        <Link href="/signup?role=seller" className="btn-secondary text-xs py-3 px-5 font-semibold whitespace-nowrap">
          Sotuvchi bo&apos;lib qo&apos;shilish
        </Link>
      </div>
    </div>
  )
}
