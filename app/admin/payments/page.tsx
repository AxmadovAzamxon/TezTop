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

  // Fetch all payment transactions with user info
  const { data: transactions } = await supabase
    .from('payment_transactions')
    .select(`
      *,
      profiles!payment_transactions_user_id_fkey(full_name, email:id)
    `)
    .in('payment_method', ['p2p_card'])
    .order('created_at', { ascending: false })
    .limit(200)

  // Flatten user info into transaction
  const enriched = (transactions || []).map((tx: any) => ({
    ...tx,
    user_name: tx.profiles?.full_name || null,
    user_email: null, // fetched separately below if needed
  }))

  // Fetch user emails from auth using service if available
  // (for now using user_id — admin can cross-reference in Supabase dashboard)

  return <AdminPaymentsClient transactions={enriched} />
}
