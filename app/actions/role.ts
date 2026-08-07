'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function switchRole(newRole: 'user' | 'seller') {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const userId = user.id as string

  // Update profile role in Supabase
  const { error } = await supabase
    .from('profiles')
    .update({ role: newRole })
    .eq('id', userId)

  if (error) {
    console.error('Failed to switch role:', error)
    return null
  }

  revalidatePath('/', 'layout')

  if (newRole === 'seller') {
    // Check if store exists
    const { data: store } = await supabase
      .from('stores')
      .select('id')
      .eq('seller_id', userId)
      .single()

    if (!store) {
      return '/seller/store'
    } else {
      return '/seller/dashboard'
    }
  } else {
    return '/home'
  }
}
