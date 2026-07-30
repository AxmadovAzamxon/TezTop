import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Heart } from 'lucide-react'
import { getServerLanguage } from '@/lib/i18n/server'

export default async function FavoritesPage() {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const { t } = await getServerLanguage()

  if (!claimsData?.claims) redirect('/login')
  const userId = claimsData.claims.sub as string

  const { data: favorites } = await supabase
    .from('favorites')
    .select('*, product:products(*, store:stores(name), images:product_images(image_url, is_primary))')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  const formatPrice = (price: number) => new Intl.NumberFormat('uz-UZ').format(price) + " so'm"

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 md:pt-8">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
        <Heart className="w-6 h-6" style={{ color: 'var(--color-accent)' }} />
        {t('favorites.title')}
      </h1>

      {favorites && favorites.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {favorites.map((fav: Record<string, unknown>) => {
            const product = fav.product as Record<string, unknown>
            if (!product) return null
            const images = product.images as Array<{ image_url: string; is_primary: boolean }> | null
            const store = product.store as { name: string } | null
            const primaryImage = images?.find(i => i.is_primary)?.image_url || images?.[0]?.image_url

            return (
              <Link key={fav.id as string} href={`/products/${product.id}`} className="card p-0 overflow-hidden group">
                <div className="aspect-square bg-gray-100 relative overflow-hidden">
                  {primaryImage ? (
                    <img src={primaryImage} alt={product.name as string} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl opacity-20">📦</div>
                  )}
                  <Heart className="absolute top-2 right-2 w-5 h-5 fill-red-500 text-red-500" />
                </div>
                <div className="p-3">
                  <p className="text-xs opacity-50 mb-1">{store?.name}</p>
                  <h3 className="text-sm font-semibold leading-tight mb-2 line-clamp-2">{product.name as string}</h3>
                  <span className="font-bold text-sm">{formatPrice(product.price as number)}</span>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="card text-center py-16 flex flex-col items-center justify-center bg-gray-50 border-dashed">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
            <Heart className="w-8 h-8 text-red-400 fill-red-100" />
          </div>
          <p className="font-bold text-lg mb-1">{t('favorites.empty')}</p>
          <p className="text-sm opacity-60 mb-6">{t('favorites.emptyDesc')}</p>
          <Link href="/search" className="btn-primary inline-flex">{t('favorites.browse')}</Link>
        </div>
      )}
    </div>
  )
}
