import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import UserNavbar from '@/components/user/UserNavbar'
import AutoLocationTracker from '@/components/user/AutoLocationTracker'
import UserRealtimeListener from '@/components/user/UserRealtimeListener'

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
    .maybeSingle()

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-bg)' }}>
      <UserRealtimeListener userId={userId} />
      <main className="flex-1 pb-20 md:pb-0 md:pt-16 min-h-screen">
        {children}
      </main>
      
      <footer className="w-full bg-white border-t border-black/5 py-8 mt-12 md:pb-8 pb-28">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 text-center text-sm opacity-60">
          <div className="flex justify-center gap-6 mb-4">
            <Link href="/terms" className="hover:opacity-100 hover:text-[var(--color-accent)] transition-colors">
              Foydalanish shartlari
            </Link>
            <Link href="/privacy" className="hover:opacity-100 hover:text-[var(--color-accent)] transition-colors">
              Maxfiylik siyosati
            </Link>
          </div>
          <p>© {new Date().getFullYear()} TEZTOP. Barcha huquqlar himoyalangan.</p>
        </div>
      </footer>

      <UserNavbar profile={profile} />
      <AutoLocationTracker />
    </div>
  )
}
