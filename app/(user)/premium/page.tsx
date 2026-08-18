import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PremiumClient from './PremiumClient'

export default async function PremiumFeaturesPage() {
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

  // In real implementation, check: if (profile.subscription_tier !== 'pro') redirect('/subscription')
  // But for testing the built features, we pass the tier to the client.

  const { data: allProducts } = await supabase
    .from('products')
    .select('*, store:stores(*), category:categories(*)')
    .eq('is_available', true)

  return <PremiumClient profile={profile} products={allProducts || []} />
}
