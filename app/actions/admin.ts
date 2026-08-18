'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createPromocode(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Avtorizatsiyadan o'tmagansiz" }
  }

  // Security Audit Fix: Strict Admin Check
  const ADMIN_EMAILS = ['ahmadovazamhon2106@gmail.com']
  if (!ADMIN_EMAILS.includes(user.email || '')) {
    return { error: "Sizda ushbu amalni bajarish uchun ruxsat yo'q" }
  }

  const code = formData.get('code') as string
  const target_type = formData.get('target_type') as string
  const duration_months = parseInt(formData.get('duration_months') as string, 10)
  const max_uses = parseInt(formData.get('max_uses') as string, 10)
  const expires_at = formData.get('expires_at') as string

  if (!code || !target_type || !duration_months || !max_uses || !expires_at) {
    return { error: "Barcha maydonlarni to'ldiring" }
  }

  const { error } = await supabase.from('promocodes').insert({
    code: code.toUpperCase().trim(),
    target_type,
    duration_months,
    max_uses,
    expires_at: new Date(expires_at).toISOString(),
    current_uses: 0
  })

  if (error) {
    if (error.code === '23505') { // Unique violation
      return { error: "Bunday promokod allaqachon mavjud" }
    }
    return { error: error.message }
  }

  revalidatePath('/admin/promocodes')
  return { success: true }
}
