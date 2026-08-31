import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SellerSidebar from '@/components/seller/SellerSidebar'
import SellerRealtimeListener from '@/components/seller/SellerRealtimeListener'

export default async function SellerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const userId = user.id as string
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()

  // Get seller's store
  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('seller_id', userId)
    .maybeSingle()

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--color-bg)' }}>
      <SellerRealtimeListener userId={userId} storeId={store?.id} />
      <SellerSidebar profile={profile} hasStore={!!store} />
      <main className="flex-1 md:ml-64 p-4 sm:p-8">
        {children}
      </main>
    </div>
  )
}
