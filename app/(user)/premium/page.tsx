import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PremiumClient from './PremiumClient'
import { getUserPriceAlerts } from '@/app/actions/priceAlerts'
import { getShoppingList, getBudget, getChatHistory } from '@/app/actions/premiumFeatures'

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
    { data: priceAlerts },
    { items: shoppingItems },
    budgetData,
    { messages: chatHistory }
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('products').select('id, name, description, price, discount_percent, brand, category_id, views_count, search_count, stock_quantity, store:stores(id, name, address, latitude, longitude), images:product_images(image_url), category:categories(name, name_uz)').eq('is_available', true).limit(100),
    supabase.from('categories').select('id, name, name_uz, icon, slug').order('name'),
    getUserPriceAlerts(),
    getShoppingList(),
    getBudget(),
    getChatHistory('shopping')
  ])

  return (
    <PremiumClient 
      profile={profile} 
      products={allProducts || []} 
      categories={categories || []}
      initialPriceAlerts={priceAlerts || []}
      initialShoppingItems={shoppingItems}
      initialBudget={budgetData.budget}
      initialCategoryId={budgetData.categoryId}
      initialChatHistory={chatHistory}
    />
  )
}
