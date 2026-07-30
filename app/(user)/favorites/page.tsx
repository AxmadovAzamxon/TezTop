import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Heart } from 'lucide-react'

export default async function FavoritesPage() {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()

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
        Sevimli Mahsulotlar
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
        <div className="card text-center py-16">
          <Heart className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p className="font-medium mb-1">Sevimli mahsulotlar yo&apos;q</p>
          <p className="text-sm opacity-60 mb-4">Mahsulotlarni sevimlilar ro&apos;yxatiga qo&apos;shing</p>
          <Link href="/search" className="btn-primary inline-flex">Mahsulotlarni ko&apos;rish</Link>
        </div>
      )}
    </div>
  )
}
