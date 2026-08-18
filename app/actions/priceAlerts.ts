'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createPriceAlert(productId: string, targetPrice: number, currentPrice: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Avtorizatsiyadan o'tmagansiz" }
  }

  const { error } = await supabase.from('price_alerts').insert({
    user_id: user.id,
    product_id: productId,
    target_price: targetPrice,
    current_price: currentPrice,
    is_triggered: currentPrice <= targetPrice
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/premium')
  return { success: true }
}

export async function deletePriceAlert(alertId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Avtorizatsiyadan o'tmagansiz" }
  }

  const { error } = await supabase
    .from('price_alerts')
    .delete()
    .eq('id', alertId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/premium')
  return { success: true }
}

export async function getUserPriceAlerts() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { data: [] }

  const { data, error } = await supabase
    .from('price_alerts')
    .select('id, target_price, current_price, is_triggered, created_at, product:products(id, name, price, images:product_images(image_url), store:stores(name))')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    return { data: [] }
  }

  return { data: data || [] }
}
