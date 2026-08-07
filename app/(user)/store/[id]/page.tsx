import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import type { Metadata, ResolvingMetadata } from 'next'
import StoreClient from './StoreClient'

type Props = {
  params: Promise<{ id: string }>
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()

  const { data: store } = await supabase
    .from('stores')
    .select('name, description, logo_url')
    .eq('id', id)
    .single()

  if (!store) {
    return {
      title: 'Do\'kon topilmadi - TEZTOP',
    }
  }

  return {
    title: `${store.name} | TEZTOP`,
    description: store.description?.substring(0, 160) || `TEZTOP orqali ${store.name} mahsulotlarini xarid qiling.`,
    openGraph: {
      title: `${store.name} | TEZTOP`,
      description: store.description?.substring(0, 160) || `TEZTOP orqali ${store.name} mahsulotlarini xarid qiling.`,
      images: store.logo_url ? [store.logo_url] : [],
    }
  }
}

export default async function StoreProfilePage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch store details
  const { data: store } = await supabase
    .from('stores')
    .select('*, seller:profiles(full_name)')
    .eq('id', id)
    .single()

  if (!store) {
    notFound()
  }

  // Fetch store's products
  const { data: products } = await supabase
    .from('products')
    .select('*, store:stores(name), images:product_images(image_url, is_primary), reviews(rating)')
    .eq('store_id', id)
    .eq('is_available', true)
    .order('created_at', { ascending: false })

  // Fetch store reviews
  const { data: storeReviews } = await supabase
    .from('store_reviews')
    .select('rating')
    .eq('store_id', id)

  // Get current user for favorites tracking
  const { data: { user } } = await supabase.auth.getUser()
  const userId = user?.id as string | undefined

  return (
    <StoreClient 
      store={store} 
      products={products || []} 
      storeReviews={storeReviews || []}
      userId={userId}
    />
  )
}
