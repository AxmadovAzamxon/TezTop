import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SellerSettingsClient from './SellerSettingsClient'

export const metadata = {
  title: 'TEZTOP Seller | Sozlamalar',
  description: 'Sotuvchi profili va to\'lov sozlamalari',
}

export const dynamic = 'force-dynamic'

export default async function SellerSettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('seller_id', user.id)
    .maybeSingle()

  if (!store) {
    redirect('/seller/dashboard')
  }

  return <SellerSettingsClient user={user} profile={profile} store={store} />
}
