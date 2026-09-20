import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PremiumClient from './PremiumClient'
import { getChatHistory } from '@/app/actions/premiumFeatures'

export default async function SellerPremiumFeaturesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('seller_id', user.id)
    .maybeSingle()

  if (!store) {
    redirect('/seller/dashboard')
  }

  // 1. Fetch all store products
  const { data: myProducts } = await supabase
    .from('products')
    .select('id, name, price, discount_percent, category_id, stock_quantity, views_count, search_count, is_available, created_at, images:product_images(image_url)')
    .eq('store_id', store.id)
    .order('views_count', { ascending: false })

  // 2. Fetch competitor products across the platform (other stores)
  const { data: competitorProducts } = await supabase
    .from('products')
    .select('id, name, price, discount_percent, category_id, store_id, store:stores(name), views_count')
    .neq('store_id', store.id)
    .eq('is_available', true)
    .limit(100)

  // 3. Fetch top trending products platform-wide for market analytics
  const { data: trendingMarket } = await supabase
    .from('products')
    .select('id, name, price, views_count, search_count, category_id')
    .eq('is_available', true)
    .order('views_count', { ascending: false })
    .limit(20)

  // 4. Fetch AI Chat History
  const { messages: chatHistory } = await getChatHistory('business')

  return (
    <PremiumClient 
      profile={profile} 
      store={store} 
      myProducts={myProducts || []} 
      competitorProducts={competitorProducts || []}
      trendingMarket={trendingMarket || []}
      initialChatHistory={chatHistory}
    />
  )
}
