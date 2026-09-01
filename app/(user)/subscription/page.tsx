import { createClient } from '@/lib/supabase/server'
import UserSubscriptionClient from './UserSubscriptionClient'

export const metadata = {
  title: 'TEZTOP Premium | Obunalar',
  description: 'TEZTOP Premium orqali aqlli xarid qilish imkoniyatlari',
}

export const dynamic = 'force-dynamic'

export default async function UserSubscriptionPage() {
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

  const { data: platformSettings } = await supabase
    .from('platform_payment_settings')
    .select('*')
    .limit(1)
    .maybeSingle()

  return <UserSubscriptionClient profile={profile} initialPlatformSettings={platformSettings} />
}
