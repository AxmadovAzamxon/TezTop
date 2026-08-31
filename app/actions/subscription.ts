'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function applyPromocode(code: string, currentRole: 'user' | 'seller') {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Avtorizatsiyadan o'tmagansiz" }
  }

  const userId = user.id

  if (!code || code.trim() === '') {
    return { error: "Promokodni kiriting" }
  }

  const cleanCode = code.toUpperCase().trim()

  // Find the promocode
  const { data: promo, error: promoError } = await supabase
    .from('promocodes')
    .select('*')
    .eq('code', cleanCode)
    .single()

  if (promoError || !promo) {
    return { error: "Bunday promokod topilmadi" }
  }

  // Validations
  if (promo.target_type !== currentRole) {
    return { error: `Bu promokod faqat ${promo.target_type === 'user' ? 'xaridorlar' : 'sotuvchilar'} uchun` }
  }

  if (new Date(promo.expires_at) < new Date()) {
    return { error: "Promokodning yaroqlilik muddati tugagan" }
  }

  if (promo.current_uses >= promo.max_uses) {
    return { error: "Ushbu promokoddan foydalanish limiti tugagan" }
  }

  // Check if user already used this code
  const { data: existingUsage } = await supabase
    .from('promocode_usages')
    .select('id')
    .eq('promocode_id', promo.id)
    .eq('user_id', userId)
    .single()

  if (existingUsage) {
    return { error: "Siz bu promokoddan allaqachon foydalangansiz" }
  }

  // Transaction-like updates
  
  // Security Audit Fix: 1. Increment Promo Usage Count Atomically to prevent Race Conditions
  const { data: success, error: rpcError } = await supabase.rpc('increment_promocode_uses', { promo_id: promo.id })
  
  if (rpcError || !success) {
    return { error: "Ushbu promokoddan foydalanish limiti tugagan" }
  }

  // 2. Fetch current profile to calculate new expiry
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_subscription_tier, user_subscription_expires_at, seller_subscription_tier, seller_subscription_expires_at')
    .eq('id', userId)
    .single()

  if (!profile) {
    return { error: "Profil topilmadi" }
  }

  const now = new Date()
  
  let currentExpiry = currentRole === 'seller'
    ? (profile.seller_subscription_expires_at ? new Date(profile.seller_subscription_expires_at) : now)
    : (profile.user_subscription_expires_at ? new Date(profile.user_subscription_expires_at) : now)
    
  let currentTier = currentRole === 'seller'
    ? profile.seller_subscription_tier
    : profile.user_subscription_tier

  // If currently free or already expired, start from NOW
  if ((currentRole === 'seller' && currentTier !== 'pro') || 
      (currentRole === 'user' && currentTier !== 'premium') || 
      currentExpiry < now) {
    currentExpiry = now
  }

  // Add duration_months
  const newExpiry = new Date(currentExpiry)
  newExpiry.setMonth(newExpiry.getMonth() + promo.duration_months)

  // 3. Update Profile
  const updateData = currentRole === 'seller'
    ? { seller_subscription_tier: 'pro', seller_subscription_expires_at: newExpiry.toISOString() }
    : { user_subscription_tier: 'premium', user_subscription_expires_at: newExpiry.toISOString() }

  const { error: profileError } = await supabase
    .from('profiles')
    .update(updateData)
    .eq('id', userId)

  if (profileError) {
    return { error: "Profilni yangilashda xatolik yuz berdi" }
  }

  // 4. Record Usage
  await supabase.from('promocode_usages').insert({
    promocode_id: promo.id,
    user_id: userId
  })

  revalidatePath('/subscription')
  revalidatePath('/seller/subscription')
  revalidatePath('/premium')
  revalidatePath('/seller/premium')

  return { 
    success: true, 
    message: `Promokod qabul qilindi! Sizga ${promo.duration_months} oylik Pro ta'rif berildi.` 
  }
}
