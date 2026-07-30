'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function switchRole(newRole: 'user' | 'seller') {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()

  if (!claimsData?.claims) {
    redirect('/login')
  }

  const userId = claimsData.claims.sub as string

  // Update profile role in Supabase
  const { error } = await supabase
    .from('profiles')
    .update({ role: newRole })
    .eq('id', userId)

  if (error) {
    console.error('Failed to switch role:', error)
    return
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
      redirect('/seller/store')
    } else {
      redirect('/seller/dashboard')
    }
  } else {
    redirect('/home')
  }
}
