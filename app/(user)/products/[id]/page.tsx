import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import type { Metadata, ResolvingMetadata } from 'next'
import ProductDetailClient from './ProductDetailClient'
import { calculateDistance } from '@/lib/utils/distance'

type Props = {
  params: Promise<{ id: string }>
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()

  const { data: product } = await supabase
    .from('products')
    .select('name, description, images:product_images(image_url, is_primary)')
    .eq('id', id)
    .single()

  if (!product) {
    return {
      title: 'Mahsulot topilmadi - TEZTOP',
    }
  }

  const primaryImage = product.images?.find((img: any) => img.is_primary)?.image_url || 
                       product.images?.[0]?.image_url

  return {
    title: `${product.name} | TEZTOP`,
    description: product.description?.substring(0, 160) || `Eng yaxshi narxlarda ${product.name} xarid qiling.`,
    openGraph: {
      title: `${product.name} | TEZTOP`,
      description: product.description?.substring(0, 160) || `Eng yaxshi narxlarda ${product.name} xarid qiling.`,
      images: primaryImage ? [primaryImage] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description: product.description?.substring(0, 160),
      images: primaryImage ? [primaryImage] : [],
    },
  }
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch product with relations
  const { data: product } = await supabase
    .from('products')
    .select('*, store:stores(*, seller:profiles(full_name)), category:categories(*), images:product_images(*), reviews:reviews(*, user:profiles(full_name, avatar_url))')
    .eq('id', id)
    .single()

  if (!product) {
    notFound()
  }

  // Increment view count
  await supabase.rpc('increment_product_views', { product_uuid: id })

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id as string | undefined

  // Check if favorited
  let isFavorited = false
  let userProfile = null
  if (userId) {
    const { data: fav } = await supabase
      .from('favorites')
      .select('id')
      .eq('user_id', userId)
      .eq('product_id', id)
      .single()
    isFavorited = !!fav

    const { data: profile } = await supabase
      .from('profiles')
      .select('latitude, longitude')
      .eq('id', userId)
      .single()
    userProfile = profile
  }

  // Calculate distance
  let distanceKm: number | null = null
  if (userProfile?.latitude && userProfile?.longitude && product.store?.latitude && product.store?.longitude) {
    distanceKm = calculateDistance(userProfile.latitude, userProfile.longitude, product.store.latitude, product.store.longitude)
  }

  // Fetch store reviews
  const { data: storeReviews } = await supabase
    .from('store_reviews')
    .select('*')
    .eq('store_id', product.store_id)

  return <ProductDetailClient 
    product={product} 
    storeReviews={storeReviews || []} 
    userId={userId} 
    initialFavorited={isFavorited} 
    distanceKm={distanceKm}
  />
}
