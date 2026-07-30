import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SellerSidebar from '@/components/seller/SellerSidebar'

export default async function SellerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()

  if (!claimsData?.claims) {
    redirect('/login')
  }

  const userId = claimsData.claims.sub as string
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  // Verify seller role
  if (profile?.role !== 'seller') {
    redirect('/home')
  }

  // Get seller's store
  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('seller_id', userId)
    .single()

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--color-bg)' }}>
      <SellerSidebar profile={profile} hasStore={!!store} />
      <main className="flex-1 md:ml-64 p-4 sm:p-8">
        {children}
      </main>
    </div>
  )
}
