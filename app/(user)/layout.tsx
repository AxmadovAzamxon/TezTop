import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import UserNavbar from '@/components/user/UserNavbar'

export default async function UserLayout({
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
    .single()

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-bg)' }}>
      <main className="flex-1 pb-20 md:pb-0">
        {children}
      </main>
      <UserNavbar profile={profile} />
    </div>
  )
}
