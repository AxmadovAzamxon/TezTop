import { createClient } from '@/lib/supabase/server'
import SellerSubscriptionClient from './SellerSubscriptionClient'

export const metadata = {
  title: 'TEZTOP Business Pro | Obunalar',
  description: 'Sotuvchilar uchun qulay va arzon tarif rejalari',
}

export const dynamic = 'force-dynamic'

export default async function SellerSubscriptionPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return <SellerSubscriptionClient profile={null} stores={[]} />
  }

  let profile: any = null
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()
  profile = data

  const { data: stores } = await supabase
    .from('stores')
    .select('id, name, logo_url, is_verified')
    .eq('owner_id', user.id)

  const { data: platformSettings } = await supabase
    .from('platform_payment_settings')
    .select('*')
    .limit(1)
    .maybeSingle()

  return <SellerSubscriptionClient profile={profile} stores={stores || []} initialPlatformSettings={platformSettings} />
}
