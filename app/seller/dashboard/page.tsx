import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Eye, Search, Sparkles, Package, TrendingUp, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { getServerLanguage } from '@/lib/i18n/server'

export default async function SellerDashboard() {
  const supabase = await createClient()
  const [
    { data: { user } },
    { t }
  ] = await Promise.all([
    supabase.auth.getUser(),
    getServerLanguage()
  ])

  if (!user) redirect('/login')
  const userId = user.id as string

  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('seller_id', userId)
    .maybeSingle()

  if (!store) {
    return (
      <div className="max-w-lg mx-auto text-center pt-20">
        <div className="text-6xl mb-6">🏪</div>
        <h1 className="text-2xl font-bold mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
          {t('seller.createStore' as any) || "Do'kon Yaratish"}
        </h1>
        <p className="opacity-60 mb-8">{t('seller.createStoreDesc' as any) || "Mahsulotlarni sotishni boshlash uchun avval do'koningizni yarating."}</p>
        <Link href="/seller/store" className="btn-primary">{t('seller.createStoreBtn' as any) || "Do'kon Yaratish"}</Link>
      </div>
    )
  }

  // Fetch stats
  const { data: products } = await supabase
    .from('products')
    .select('id, name, price, views_count, search_count, ai_recommendation_count, is_available, created_at')
    .eq('store_id', store.id)
    .order('created_at', { ascending: false })

  const totalViews = products?.reduce((s, p) => s + (p.views_count || 0), 0) || 0
  const totalSearches = products?.reduce((s, p) => s + (p.search_count || 0), 0) || 0
  const totalAIRecs = products?.reduce((s, p) => s + (p.ai_recommendation_count || 0), 0) || 0
  const totalProducts = products?.length || 0

  const formatPrice = (price: number) => new Intl.NumberFormat('uz-UZ').format(price) + " so'm"

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8" style={{ fontFamily: 'var(--font-heading)' }}>
        {t('seller.dashboard' as any) || 'Dashboard'} — {store.name}
      </h1>

      {/* Verification Warning */}
      {!store.is_verified && (
        <div className="mb-8 p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700 flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 flex-shrink-0 text-amber-600" />
          <div>
            <h3 className="font-bold text-amber-800 mb-1">{t('seller.dashboard.pending' as any) || "Do'koningiz tekshiruvda"}</h3>
            <p className="text-sm opacity-80 leading-relaxed">
              {t('seller.dashboard.pendingDesc' as any) || "Do'kon ma'lumotlari adminlar tomonidan tasdiqlanishini kuting. Tasdiqlanmaguncha yangi mahsulot qo'sha olmaysiz."}
            </p>
          </div>
        </div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: t('seller.stats.views' as any) || "Ko'rishlar", value: totalViews, icon: Eye, color: '#3B82F6' },
          { label: t('seller.stats.searches' as any) || 'Qidiruvlar', value: totalSearches, icon: Search, color: '#22C55E' },
          { label: t('seller.stats.ai' as any) || 'AI Tavsiyalar', value: totalAIRecs, icon: Sparkles, color: '#7342E2' },
          { label: t('seller.stats.products' as any) || 'Mahsulotlar', value: totalProducts, icon: Package, color: '#F59E0B' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
                <Icon className="w-5 h-5" style={{ color }} />
              </div>
            </div>
            <div className="text-2xl font-bold">{value.toLocaleString()}</div>
            <div className="text-xs opacity-50">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Analytics Funnel */}
        <div className="card">
          <h2 className="text-lg font-bold flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
            {t('seller.dashboard.funnel' as any) || 'Xaridorlar Voronkasi (Funnel)'}
          </h2>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium">{t('seller.dashboard.totalSearches' as any) || 'Umumiy Qidiruvlar'}</span>
                <span className="font-bold">{totalSearches.toLocaleString()}</span>
              </div>
              <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: '100%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium flex items-center gap-1"><Sparkles className="w-3 h-3 text-[var(--color-accent)]" /> {t('seller.stats.ai' as any) || 'AI Tavsiyalar'}</span>
                <span className="font-bold">{totalAIRecs.toLocaleString()}</span>
              </div>
              <div className="h-4 bg-gray-100 rounded-full overflow-hidden flex">
                <div className="h-full bg-[var(--color-accent)] rounded-full" style={{ width: `${totalSearches > 0 ? (totalAIRecs / totalSearches) * 100 : 0}%` }}></div>
              </div>
              {totalSearches > 0 && <p className="text-[10px] text-gray-400 mt-1 text-right">{t('seller.dashboard.searchToAi' as any) || "Qidiruvdan tavsiyaga o'tish"}: {((totalAIRecs / totalSearches) * 100).toFixed(1)}%</p>}
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium flex items-center gap-1"><Eye className="w-3 h-3 text-orange-500" /> {t('seller.dashboard.productViews' as any) || "Mahsulot sahifasini ko'rish"}</span>
                <span className="font-bold">{totalViews.toLocaleString()}</span>
              </div>
              <div className="h-4 bg-gray-100 rounded-full overflow-hidden flex">
                <div className="h-full bg-orange-500 rounded-full" style={{ width: `${totalSearches > 0 ? (totalViews / totalSearches) * 100 : 0}%` }}></div>
              </div>
              {totalAIRecs > 0 && <p className="text-[10px] text-gray-400 mt-1 text-right">{t('seller.dashboard.aiToView' as any) || "Tavsiyadan ko'rishga o'tish"}: {((totalViews / totalAIRecs) * 100).toFixed(1)}%</p>}
            </div>
          </div>
        </div>

        {/* Top Products by Views */}
        <div className="card">
          <h2 className="text-lg font-bold flex items-center gap-2 mb-6">
            <Eye className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
            {t('seller.dashboard.topProducts' as any) || "Eng ko'p ko'rilganlar"}
          </h2>

          {products && products.length > 0 ? (
            <div className="space-y-4">
              {[...products].sort((a, b) => (b.views_count || 0) - (a.views_count || 0)).slice(0, 5).map(p => {
                const maxViews = Math.max(...products.map(x => x.views_count || 0), 1)
                const percent = Math.min(100, Math.max(5, ((p.views_count || 0) / maxViews) * 100))
                return (
                  <div key={p.id}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium truncate max-w-[200px]">{p.name}</span>
                      <span className="font-bold text-gray-600">{p.views_count} {t('seller.dashboard.times' as any) || 'martta'}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${percent}%`, background: 'var(--color-accent)' }}></div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-8 opacity-60">{t('seller.dashboard.noData' as any) || "Ma'lumot yetarli emas"}</div>
          )}
        </div>
      </div>

      {/* Recent products */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Package className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
            {t('seller.dashboard.allProducts' as any) || 'Barcha Mahsulotlar'}
          </h2>
          <Link href="/seller/products" className="text-sm font-medium" style={{ color: 'var(--color-accent)' }}>
            {t('seller.dashboard.fullList' as any) || "To'liq ro'yxat →"}
          </Link>
        </div>

        {products && products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b" style={{ borderColor: 'var(--color-border)' }}>
                  <th className="text-left py-3 opacity-50 font-medium">{t('seller.dashboard.table.product' as any) || 'Mahsulot'}</th>
                  <th className="text-right py-3 opacity-50 font-medium">{t('seller.dashboard.table.price' as any) || 'Narx'}</th>
                  <th className="text-right py-3 opacity-50 font-medium">{t('seller.dashboard.table.views' as any) || "Ko'rishlar"}</th>
                  <th className="text-right py-3 opacity-50 font-medium">{t('seller.dashboard.table.status' as any) || 'Holat'}</th>
                </tr>
              </thead>
              <tbody>
                {products.slice(0, 5).map((p) => (
                  <tr key={p.id} className="border-b last:border-0" style={{ borderColor: 'var(--color-border)' }}>
                    <td className="py-3 font-medium">{p.name}</td>
                    <td className="py-3 text-right">{formatPrice(p.price)}</td>
                    <td className="py-3 text-right">{p.views_count}</td>
                    <td className="py-3 text-right">
                      <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${p.is_available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {p.is_available ? (t('seller.dashboard.status.available' as any) || 'Mavjud') : (t('seller.dashboard.status.outOfStock' as any) || 'Tugagan')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 opacity-60">
            <p>{t('seller.dashboard.noProducts' as any) || "Hali mahsulot yo'q"}</p>
            {store.is_verified && (
              <Link href="/seller/products/new" className="btn-primary mt-4 inline-flex">
                {t('seller.dashboard.addProduct' as any) || "Mahsulot qo'shish"}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
