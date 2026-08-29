import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminPaymentsClient from './AdminPaymentsClient'

export const metadata = {
  title: 'TEZTOP Admin | To\'lovlar',
  description: 'P2P to\'lovlarni tasdiqlash va boshqarish',
}

export const dynamic = 'force-dynamic'

export default async function AdminPaymentsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Only admin role can access this page
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!profile || profile.role !== 'admin') {
    redirect('/home')
  }

  // Fetch all payment transactions
  const { data: transactions } = await supabase
    .from('payment_transactions')
    .select('*')
    .in('payment_method', ['p2p_card'])
    .order('created_at', { ascending: false })
    .limit(200)

  // Fetch corresponding profiles
  const userIds = Array.from(new Set((transactions || []).map(tx => tx.user_id)))
  let profileMap: Record<string, { full_name: string | null; phone: string | null }> = {}

  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, full_name, phone')
      .in('id', userIds)

    if (profiles) {
      profileMap = profiles.reduce((acc, p) => {
        acc[p.id] = { full_name: p.full_name, phone: p.phone }
        return acc
      }, {} as typeof profileMap)
    }
  }

  // Enrich transactions with user info
  const enriched = (transactions || []).map(tx => ({
    ...tx,
    user_name: profileMap[tx.user_id]?.full_name || null,
    user_email: profileMap[tx.user_id]?.phone || null,
  }))

  return <AdminPaymentsClient transactions={enriched} />
}
