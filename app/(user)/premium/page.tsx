import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PremiumClient from './PremiumClient'
import { getUserPriceAlerts } from '@/app/actions/priceAlerts'

export default async function PremiumFeaturesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const [
    { data: profile },
    { data: allProducts },
    { data: categories },
    { data: priceAlerts }
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('products').select('id, name, description, price, discount_percent, brand, category_id, views_count, search_count, store:stores(id, name, address, latitude, longitude), images:product_images(image_url), category:categories(name, name_uz)').eq('is_available', true).limit(100),
    supabase.from('categories').select('id, name, name_uz, icon').order('name'),
    getUserPriceAlerts()
  ])

  return (
    <PremiumClient 
      profile={profile} 
      products={allProducts || []} 
      categories={categories || []}
      initialPriceAlerts={priceAlerts || []}
    />
  )
}
