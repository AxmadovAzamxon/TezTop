import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PremiumClient from './PremiumClient'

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
    .single()

  if (!store) {
    redirect('/seller/store')
  }

  // Fetch some mock analytics data from products
  const { data: myProducts } = await supabase
    .from('products')
    .select('id, name, views_count, search_count, price')
    .eq('store_id', store.id)
    .order('views_count', { ascending: false })
    .limit(10)

  return <PremiumClient profile={profile} myProducts={myProducts || []} />
}
