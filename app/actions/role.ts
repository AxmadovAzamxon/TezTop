'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function switchRole(newRole: 'user' | 'seller') {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return '/login'
    }

    const userId = user.id as string

    // Update profile role in background if permitted
    try {
      await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId)
    } catch (e) {
      console.warn('Could not update role in profiles:', e)
    }

    try {
      revalidatePath('/', 'layout')
    } catch (e) {
      // ignore revalidatePath error in server action
    }

    return newRole === 'seller' ? '/seller/dashboard' : '/home'
  } catch (err) {
    console.error('Exception in switchRole:', err)
    return newRole === 'seller' ? '/seller/dashboard' : '/home'
  }
}
