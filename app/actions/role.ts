'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function switchRole(newRole: 'user' | 'seller') {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return null
    }

    const userId = user.id as string

    if (newRole === 'seller') {
      // Check if store exists
      const { data: store, error: storeError } = await supabase
        .from('stores')
        .select('id')
        .eq('seller_id', userId)
        .maybeSingle()

      if (!store) {
        return '/seller/dashboard'
      }
    }

    // Only update profile role if they have a store (or if switching to 'user')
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
      return '/seller/dashboard'
    } else {
      return '/home'
    }
  } catch (err) {
    console.error('Exception in switchRole:', err)
    return null
  }
}
