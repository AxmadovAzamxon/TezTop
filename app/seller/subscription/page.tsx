import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SellerSubscriptionClient from './SellerSubscriptionClient'

export const metadata = {
  title: 'TEZTOP Business Pro | Sotuvchi Obunalari',
  description: 'Sotuvchilar uchun TEZTOP Pro orqali biznesingizni rivojlantiring',
}

export const dynamic = 'force-dynamic'

export default async function SellerSubscriptionPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: store } = await supabase
    .from('stores')
    .select('id')
    .eq('seller_id', user.id)
    .maybeSingle()

  if (!store) {
    redirect('/seller/dashboard')
  }

  let profile: any = null
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()
  profile = data

  return <SellerSubscriptionClient profile={profile} />
}
