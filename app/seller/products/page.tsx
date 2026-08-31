import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Package, Plus, Eye } from 'lucide-react'
import ProductActions from '@/components/seller/ProductActions'
import { getServerLanguage } from '@/lib/i18n/server'

export default async function SellerProductsPage() {
  const { t } = await getServerLanguage()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const userId = user.id as string

  const { data: store } = await supabase
    .from('stores')
    .select('id, is_verified')
    .eq('seller_id', userId)
    .maybeSingle()

  if (!store) redirect('/seller/dashboard')

  const { data: products } = await supabase
    .from('products')
    .select('*, category:categories(slug, name, name_uz), images:product_images(image_url, is_primary)')
    .eq('store_id', store.id)
    .order('created_at', { ascending: false })

  const formatPrice = (price: number) => new Intl.NumberFormat('uz-UZ').format(price) + " so'm"

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
          <Package className="w-6 h-6" style={{ color: 'var(--color-accent)' }} />
          {t('seller.products.title' as any) || "Mahsulotlar"}
        </h1>
        {store.is_verified && (
          <Link href="/seller/products/new" className="btn-primary">
            <Plus className="w-4 h-4" />
            {t('seller.products.add' as any) || "Yangi mahsulot"}
          </Link>
        )}
      </div>

      {!store.is_verified && (
        <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 text-sm">
          {t('seller.dashboard.pendingDesc' as any) || "Do'kon ma'lumotlari adminlar tomonidan tasdiqlanishini kuting. Tasdiqlanmaguncha yangi mahsulot qo'sha olmaysiz."}
        </div>
      )}

      {products && products.length > 0 ? (
        <div className="grid gap-4">
          {products.map((product: Record<string, unknown>) => {
            const p = product as Record<string, unknown>
            const images = p.images as Array<{ image_url: string; is_primary: boolean }> | null
            const category = p.category as { slug?: string; name: string; name_uz: string } | null
            const primaryImage = images?.find(i => i.is_primary)?.image_url || images?.[0]?.image_url

            return (
              <div key={p.id as string} className="card flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                  {primaryImage ? (
                    <img src={primaryImage} alt={p.name as string} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl opacity-20">📦</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm truncate">{p.name as string}</h3>
                  <p className="text-xs opacity-50">{category?.slug ? t(`category.${category.slug}` as any) : (category?.name_uz || category?.name || (t('common.noCategory' as any) || 'Kategoriyasiz'))}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-sm font-bold">{formatPrice(p.price as number)}</span>
                    {(p.discount_percent as number) > 0 && (
                      <span className="text-xs text-red-500 font-medium">-{p.discount_percent as number}%</span>
                    )}
                    <span className="text-xs opacity-40 flex items-center gap-1">
                      <Eye className="w-3 h-3" /> {(p.views_count as number) || 0}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${(p.is_available as boolean) ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {(p.is_available as boolean) ? (t('common.available' as any) || 'Mavjud') : (t('common.unavailable' as any) || 'Mavjud emas')}
                  </span>
                  <ProductActions productId={p.id as string} />
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="card text-center py-16">
          <Package className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p className="font-medium mb-1">{t('seller.products.empty' as any) || "Hali mahsulot yo'q"}</p>
          <p className="text-sm opacity-60 mb-4">{t('seller.products.emptyDesc' as any) || "Birinchi mahsulotingizni qo'shing"}</p>
          {store.is_verified && (
            <Link href="/seller/products/new" className="btn-primary inline-flex">
              <Plus className="w-4 h-4" />
              {t('seller.products.add' as any) || "Mahsulot qo'shish"}
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
