import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { User, Mail, Phone, LogOut, Settings, Store, ArrowRightLeft } from 'lucide-react'
import { switchRole } from '@/app/actions/role'
import ProfileLocation from './ProfileLocation'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()

  if (!claimsData?.claims) redirect('/login')
  const userId = claimsData.claims.sub as string
  const email = claimsData.claims.email as string

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  const { data: searchHistory } = await supabase
    .from('search_history')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(10)

  const { count: favCount } = await supabase
    .from('favorites')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)

  return (
    <div className="max-w-[640px] mx-auto px-4 sm:px-8 pt-6 md:pt-8">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
        <Settings className="w-6 h-6" style={{ color: 'var(--color-accent)' }} />
        Profil
      </h1>

      {/* Profile card */}
      <div className="card mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[var(--color-accent)]/10 flex items-center justify-center">
            <User className="w-8 h-8" style={{ color: 'var(--color-accent)' }} />
          </div>
          <div>
            <h2 className="text-lg font-bold">{profile?.full_name || 'Foydalanuvchi'}</h2>
            <div className="flex items-center gap-1 text-sm opacity-60">
              <Mail className="w-3 h-3" />
              {email}
            </div>
            {profile?.phone && (
              <div className="flex items-center gap-1 text-sm opacity-60">
                <Phone className="w-3 h-3" />
                {profile.phone}
              </div>
            )}
          </div>
        </div>
      </div>

      <ProfileLocation profile={profile} />

      {/* Mode Switcher Card */}
      <div className="card mb-6 p-5 border-2" style={{ borderColor: 'rgba(115, 66, 226, 0.2)', background: 'rgba(115, 66, 226, 0.03)' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 flex items-center justify-center">
              <Store className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
            </div>
            <div>
              <p className="font-bold text-sm">Sotuvchi Rejimi</p>
              <p className="text-xs opacity-60">Do&apos;koningizni boshqaring va mahsulotlar qo&apos;shing</p>
            </div>
          </div>
          <form action={async () => {
            'use server'
            await switchRole('seller')
          }}>
            <button
              type="submit"
              className="btn-primary text-xs py-2.5 px-4 inline-flex items-center gap-1.5"
            >
              <span>O&apos;tish</span>
              <ArrowRightLeft className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="card text-center">
          <div className="text-2xl font-bold" style={{ color: 'var(--color-accent)' }}>{favCount || 0}</div>
          <div className="text-xs opacity-60">Sevimlilar</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold" style={{ color: 'var(--color-accent)' }}>{searchHistory?.length || 0}</div>
          <div className="text-xs opacity-60">Qidiruvlar</div>
        </div>
      </div>

      {/* Search history */}
      {searchHistory && searchHistory.length > 0 && (
        <div className="mb-6">
          <h3 className="font-bold mb-3">Qidiruv tarixi</h3>
          <div className="space-y-2">
            {searchHistory.map((item) => (
              <div key={item.id} className="card py-3 px-4">
                <p className="text-sm">&quot;{item.query}&quot;</p>
                <p className="text-xs opacity-40 mt-1">
                  {new Date(item.created_at).toLocaleDateString('uz-UZ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sign out */}
      <form action="/auth/signout" method="post">
        <button
          type="submit"
          className="w-full card flex items-center justify-center gap-2 py-4 text-red-500 font-medium hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Chiqish
        </button>
      </form>
    </div>
  )
}
