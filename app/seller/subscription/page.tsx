import { createClient } from '@/lib/supabase/server'
import SellerSubscriptionClient from './SellerSubscriptionClient'

export const metadata = {
  title: 'TEZTOP Business Pro | Sotuvchi Obunalari',
  description: 'Sotuvchilar uchun TEZTOP Pro orqali biznesingizni rivojlantiring',
}

export const dynamic = 'force-dynamic'

export default async function SellerSubscriptionPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let profile: any = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()
    profile = data
  }

  return <SellerSubscriptionClient profile={profile} />
}
