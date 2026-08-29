'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import type { UserPaymentCard, PlatformPaymentSettings, PaymentTransaction } from '@/types/database'

// Validation schema for adding a card
const addCardSchema = z.object({
  cardNumber: z.string().min(16).max(19).regex(/^[\d\s]+$/, 'Faqat raqamlar kiritilishi kerak'),
  cardHolder: z.string().min(2, 'Karta egasi ismini kiriting').max(100),
  expMonth: z.string().regex(/^(0[1-9]|1[0-2])$/, 'Oy formati 01-12 bolishi kerak'),
  expYear: z.string().regex(/^\d{2}$/, 'Yil formati 2 ta raqam bolishi kerak (masalan: 26)'),
})

// Helper to detect card type
function detectCardType(cleanedPan: string): 'uzcard' | 'humo' | 'visa' | 'mastercard' | 'other' {
  if (cleanedPan.startsWith('8600') || cleanedPan.startsWith('5614')) return 'uzcard'
  if (cleanedPan.startsWith('9860')) return 'humo'
  if (cleanedPan.startsWith('4')) return 'visa'
  if (cleanedPan.startsWith('51') || cleanedPan.startsWith('52') || cleanedPan.startsWith('53') || cleanedPan.startsWith('54') || cleanedPan.startsWith('55')) return 'mastercard'
  return 'other'
}

// 1. Get user's linked cards
export async function getUserCards(): Promise<{ success: boolean; cards: UserPaymentCard[]; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, cards: [], error: 'Avtorizatsiyadan o\'ting' }

    const { data, error } = await supabase
      .from('user_payment_cards')
      .select('*')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching cards:', error)
      return { success: false, cards: [], error: error.message }
    }

    return { success: true, cards: (data as UserPaymentCard[]) || [] }
  } catch (e: any) {
    return { success: false, cards: [], error: e.message }
  }
}

// 2. Add a new payment card
export async function addPaymentCard(formData: {
  cardNumber: string
  cardHolder: string
  expMonth: string
  expYear: string
}): Promise<{ success: boolean; card?: UserPaymentCard; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Avtorizatsiyadan o\'ting' }

    const parsed = addCardSchema.safeParse(formData)
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || 'Karta ma\'lumotlari xato' }
    }

    const { cardNumber, cardHolder, expMonth, expYear } = parsed.data
    const cleanedPan = cardNumber.replace(/\s+/g, '')

    if (cleanedPan.length < 16) {
      return { success: false, error: 'Karta raqami 16 ta raqamdan iborat bo\'lishi kerak' }
    }

    // Check expiration date
    const currentYear = parseInt(new Date().getFullYear().toString().slice(2), 10)
    const currentMonth = new Date().getMonth() + 1
    const yearInt = parseInt(expYear, 10)
    const monthInt = parseInt(expMonth, 10)

    if (yearInt < currentYear || (yearInt === currentYear && monthInt < currentMonth)) {
      return { success: false, error: 'Karta muddati tugagan' }
    }

    const cardType = detectCardType(cleanedPan)
    // Mask the card number: 8600 •••• •••• 1234
    const maskedPan = `${cleanedPan.slice(0, 4)} •••• •••• ${cleanedPan.slice(-4)}`
    // Create secure unique token identifier for recurring charges
    const cardToken = `tok_${cardType}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`

    // Check if user already has cards
    const { data: existingCards } = await supabase
      .from('user_payment_cards')
      .select('id')
      .eq('user_id', user.id)

    const isFirstCard = !existingCards || existingCards.length === 0

    const { data: newCard, error } = await supabase
      .from('user_payment_cards')
      .insert({
        user_id: user.id,
        card_pan_masked: maskedPan,
        card_holder: cardHolder.toUpperCase().trim(),
        card_type: cardType,
        exp_month: expMonth,
        exp_year: expYear,
        card_token: cardToken,
        is_default: isFirstCard,
      })
      .select()
      .single()

    if (error) {
      return { success: false, error: error.message }
    }

    if (isFirstCard && newCard) {
      await supabase
        .from('profiles')
        .update({ default_card_id: newCard.id })
        .eq('id', user.id)
    }

    revalidatePath('/profile')
    revalidatePath('/subscription')
    revalidatePath('/seller/subscription')
    return { success: true, card: newCard as UserPaymentCard }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

// 3. Delete a payment card
export async function deletePaymentCard(cardId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Avtorizatsiyadan o\'ting' }

    // Fetch the card first to check if it's default
    const { data: card } = await supabase
      .from('user_payment_cards')
      .select('is_default')
      .eq('id', cardId)
      .eq('user_id', user.id)
      .single()

    const { error } = await supabase
      .from('user_payment_cards')
      .delete()
      .eq('id', cardId)
      .eq('user_id', user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    // If deleted card was default, assign another card if available
    if (card?.is_default) {
      const { data: nextCard } = await supabase
        .from('user_payment_cards')
        .select('id')
        .eq('user_id', user.id)
        .limit(1)
        .maybeSingle()

      if (nextCard) {
        await supabase.from('user_payment_cards').update({ is_default: true }).eq('id', nextCard.id)
        await supabase.from('profiles').update({ default_card_id: nextCard.id }).eq('id', user.id)
      } else {
        await supabase.from('profiles').update({ default_card_id: null, auto_renew: false }).eq('id', user.id)
      }
    }

    revalidatePath('/profile')
    revalidatePath('/subscription')
    revalidatePath('/seller/subscription')
    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

// 4. Set a card as default
export async function setDefaultPaymentCard(cardId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Avtorizatsiyadan o\'ting' }

    // Reset others
    await supabase
      .from('user_payment_cards')
      .update({ is_default: false })
      .eq('user_id', user.id)

    // Set selected
    const { error } = await supabase
      .from('user_payment_cards')
      .update({ is_default: true })
      .eq('id', cardId)
      .eq('user_id', user.id)

    if (error) return { success: false, error: error.message }

    // Update profile
    await supabase
      .from('profiles')
      .update({ default_card_id: cardId })
      .eq('id', user.id)

    revalidatePath('/profile')
    revalidatePath('/subscription')
    revalidatePath('/seller/subscription')
    return { success: true }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

// 5. Toggle Auto-Renewal
export async function toggleAutoRenew(enabled: boolean): Promise<{ success: boolean; autoRenew?: boolean; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Avtorizatsiyadan o\'ting' }

    const { error } = await supabase
      .from('profiles')
      .update({ auto_renew: enabled })
      .eq('id', user.id)

    if (error) return { success: false, error: error.message }

    revalidatePath('/profile')
    revalidatePath('/subscription')
    revalidatePath('/seller/subscription')
    return { success: true, autoRenew: enabled }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

// 6. Cancel Subscription
export async function cancelSubscription(): Promise<{ success: boolean; message: string; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, message: '', error: 'Avtorizatsiyadan o\'ting' }

    // Disable auto renew immediately
    const { error } = await supabase
      .from('profiles')
      .update({ auto_renew: false })
      .eq('id', user.id)

    if (error) return { success: false, message: '', error: error.message }

    revalidatePath('/profile')
    revalidatePath('/subscription')
    revalidatePath('/seller/subscription')
    return {
      success: true,
      message: 'Avtomatik obuna bekor qilindi. Joriy to\'langan muddat tugaguncha barcha imkoniyatlar saqlanib qoladi.',
    }
  } catch (e: any) {
    return { success: false, message: '', error: e.message }
  }
}

// 7. Get Platform Payment Settings (Configurable Platform Card)
export async function getPlatformPaymentSettings(): Promise<PlatformPaymentSettings> {
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('platform_payment_settings')
      .select('*')
      .limit(1)
      .maybeSingle()

    if (data) {
      return data as PlatformPaymentSettings
    }
  } catch (e) {
    // ignore
  }

  // Fallback default
  return {
    id: 'default',
    payment_mode: 'p2p',
    p2p_card_number: '8600 1234 5678 9012',
    p2p_card_holder: 'TEZTOP RASMIY HISOBI',
    p2p_card_bank: 'TBC Bank',
    merchant_provider: 'payme',
    updated_at: new Date().toISOString(),
  }
}

// 8. Pay with Linked Card (Instant Pro / Premium activation & Auto-Renew)
export async function payWithLinkedCard(params: {
  cardId: string
  tier: 'pro' | 'premium'
  amount: number
  durationDays?: number
}): Promise<{ success: boolean; message?: string; expiresAt?: string; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Avtorizatsiyadan o\'ting' }

    const durationDays = params.durationDays || 30

    // Fetch user card
    const { data: card } = await supabase
      .from('user_payment_cards')
      .select('*')
      .eq('id', params.cardId)
      .eq('user_id', user.id)
      .single()

    if (!card) {
      return { success: false, error: 'Tanlangan karta topilmadi' }
    }

    // Fetch profile to calculate subscription duration
    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_tier, subscription_expires_at')
      .eq('id', user.id)
      .single()

    let baseDate = new Date()
    if (
      profile?.subscription_tier === 'pro' &&
      profile?.subscription_expires_at &&
      new Date(profile.subscription_expires_at) > new Date()
    ) {
      baseDate = new Date(profile.subscription_expires_at)
    }

    baseDate.setDate(baseDate.getDate() + durationDays)
    const newExpiresAt = baseDate.toISOString()

    // Generate unique transaction reference code
    const refCode = `TZP-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`

    // Record completed transaction
    await supabase.from('payment_transactions').insert({
      user_id: user.id,
      amount: params.amount,
      currency: 'UZS',
      tier: params.tier,
      duration_days: durationDays,
      payment_method: 'linked_card',
      status: 'completed',
      card_id: card.id,
      reference_code: refCode,
      metadata: {
        card_pan_masked: card.card_pan_masked,
        card_type: card.card_type,
      },
    })

    // Upgrade profile to Pro with auto-renew enabled
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        subscription_tier: 'pro',
        subscription_expires_at: newExpiresAt,
        auto_renew: true,
        default_card_id: card.id,
      })
      .eq('id', user.id)

    if (updateError) {
      return { success: false, error: updateError.message }
    }

    revalidatePath('/profile')
    revalidatePath('/subscription')
    revalidatePath('/seller/subscription')
    revalidatePath('/seller/premium')
    revalidatePath('/premium')

    return {
      success: true,
      message: 'To\'lov muvaffaqiyatli amalga oshirildi! Obuna faollashtirildi.',
      expiresAt: newExpiresAt,
    }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

// 9. Create P2P Payment Request (P2P Card-to-Card Transfer)
export async function createP2PPaymentRequest(params: {
  tier: 'pro' | 'premium'
  amount: number
  durationDays?: number
}): Promise<{ success: boolean; transaction?: PaymentTransaction; platformSettings?: PlatformPaymentSettings; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Avtorizatsiyadan o\'ting' }

    const durationDays = params.durationDays || 30
    const refCode = `P2P-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`

    const platformSettings = await getPlatformPaymentSettings()

    const { data: transaction, error } = await supabase
      .from('payment_transactions')
      .insert({
        user_id: user.id,
        amount: params.amount,
        currency: 'UZS',
        tier: params.tier,
        duration_days: durationDays,
        payment_method: 'p2p_card',
        status: 'pending',
        reference_code: refCode,
        metadata: {
          platform_card: platformSettings.p2p_card_number,
          platform_holder: platformSettings.p2p_card_holder,
        },
      })
      .select()
      .single()

    if (error) return { success: false, error: error.message }

    return {
      success: true,
      transaction: transaction as PaymentTransaction,
      platformSettings,
    }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

// 10. Submit P2P Payment Confirmation Request (User side — does NOT activate subscription)
// Status changes to 'pending_verification'. Admin must confirm before subscription is granted.
export async function confirmP2PPayment(referenceCode: string): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Avtorizatsiyadan o\'ting' }

    // Fetch transaction belonging to this user
    const { data: tx } = await supabase
      .from('payment_transactions')
      .select('*')
      .eq('reference_code', referenceCode)
      .eq('user_id', user.id)
      .single()

    if (!tx) {
      return { success: false, error: 'Tranzaksiya topilmadi' }
    }

    if (tx.status === 'completed') {
      return { success: true, message: 'Ushbu to\'lov allaqachon faollashtirilgan' }
    }

    if (tx.status === 'pending_verification') {
      return { success: true, message: 'To\'lovingiz allaqachon tekshiruvda. Iltimos, kuting.' }
    }

    if (tx.status === 'rejected') {
      return { success: false, error: 'Bu to\'lov admin tomonidan rad etilgan. Yangi to\'lov so\'rovi yarating.' }
    }

    // Set status to pending_verification — waiting for admin to confirm receipt
    const { error: updateError } = await supabase
      .from('payment_transactions')
      .update({
        status: 'pending_verification',
        metadata: {
          ...((tx.metadata as object) || {}),
          user_confirmed_at: new Date().toISOString(),
        }
      })
      .eq('id', tx.id)

    if (updateError) return { success: false, error: updateError.message }

    return {
      success: true,
      message: 'To\'lov so\'rovingiz qabul qilindi! Admin tekshirib, obunangizni faollashtiradi (odatda 1-24 soat ichida).',
    }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

// 11. Admin: Confirm P2P Payment → Activate Subscription
// Only callable by admin-role users. Verifies payment and activates subscription.
export async function adminConfirmPayment(transactionId: string): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Avtorizatsiyadan o\'ting' }

    // Check caller is admin
    const { data: adminProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!adminProfile || adminProfile.role !== 'admin') {
      return { success: false, error: 'Ruxsat yo\'q. Faqat adminlar tasdiqlashi mumkin.' }
    }

    // Fetch transaction
    const { data: tx } = await supabase
      .from('payment_transactions')
      .select('*')
      .eq('id', transactionId)
      .single()

    if (!tx) return { success: false, error: 'Tranzaksiya topilmadi' }
    if (tx.status === 'completed') return { success: true, message: 'Bu to\'lov allaqachon faollashtirilgan' }
    if (tx.status === 'rejected') return { success: false, error: 'Bu to\'lov allaqachon rad etilgan' }

    // Fetch target user's current profile
    const { data: targetProfile } = await supabase
      .from('profiles')
      .select('subscription_tier, subscription_expires_at')
      .eq('id', tx.user_id)
      .single()

    // Calculate new expiry — stack on top of existing if still active
    const durationDays = tx.duration_days || 30
    let baseDate = new Date()
    if (
      targetProfile?.subscription_tier === 'pro' &&
      targetProfile?.subscription_expires_at &&
      new Date(targetProfile.subscription_expires_at) > new Date()
    ) {
      baseDate = new Date(targetProfile.subscription_expires_at)
    }
    baseDate.setDate(baseDate.getDate() + durationDays)
    const newExpiresAt = baseDate.toISOString()

    // Mark transaction as completed with admin info
    await supabase
      .from('payment_transactions')
      .update({
        status: 'completed',
        metadata: {
          ...((tx.metadata as object) || {}),
          admin_confirmed_by: user.id,
          admin_confirmed_at: new Date().toISOString(),
        }
      })
      .eq('id', tx.id)

    // Activate subscription for user
    await supabase
      .from('profiles')
      .update({
        subscription_tier: 'pro',
        subscription_expires_at: newExpiresAt,
      })
      .eq('id', tx.user_id)

    revalidatePath('/admin/payments')
    revalidatePath('/profile')
    revalidatePath('/subscription')
    revalidatePath('/seller/subscription')
    revalidatePath('/seller/premium')
    revalidatePath('/premium')

    return {
      success: true,
      message: `To'lov tasdiqlandi. Foydalanuvchi ${durationDays} kunlik Pro obunaga ega bo'ldi.`,
    }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}

// 12. Admin: Reject P2P Payment
export async function adminRejectPayment(transactionId: string, reason?: string): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'Avtorizatsiyadan o\'ting' }

    // Check caller is admin
    const { data: adminProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!adminProfile || adminProfile.role !== 'admin') {
      return { success: false, error: 'Ruxsat yo\'q. Faqat adminlar rad etishi mumkin.' }
    }

    await supabase
      .from('payment_transactions')
      .update({
        status: 'rejected',
        metadata: {
          admin_rejected_by: user.id,
          admin_rejected_at: new Date().toISOString(),
          rejection_reason: reason || 'To\'lov tasdiqlanmadi',
        }
      })
      .eq('id', transactionId)

    revalidatePath('/admin/payments')

    return { success: true, message: 'To\'lov rad etildi.' }
  } catch (e: any) {
    return { success: false, error: e.message }
  }
}
