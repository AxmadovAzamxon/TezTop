'use client'

import { useLanguage } from '@/lib/i18n/LanguageContext'
import { logOut } from '@/app/(auth)/actions'
import { User } from '@supabase/supabase-js'
import { MapPin, User as UserIcon, Settings, LogOut, Check } from 'lucide-react'
import ProfileLocation from './ProfileLocation'

export default function ProfileClient({ user, profile }: { user: User; profile: any }) {
  const { t, language, setLanguage } = useLanguage()

  const handleLogout = async () => {
    await logOut()
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6">
      <div className="card overflow-hidden">
        <div className="p-8 border-b border-black/5 bg-gradient-to-r from-purple-50 to-white">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[var(--color-accent)] flex items-center justify-center text-white shadow-lg">
              <UserIcon className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-heading">{t('profile.title')}</h1>
              <p className="text-sm opacity-60 mt-1">{user.email}</p>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Role Info */}
          <div>
            <h3 className="text-sm font-semibold opacity-60 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Settings className="w-4 h-4" />
              {t('profile.role')}
            </h3>
            <div className="inline-flex px-4 py-2 rounded-xl bg-purple-50 text-purple-700 font-semibold text-sm border border-purple-100">
              {profile?.role === 'seller' ? t('profile.role.seller') : t('profile.role.buyer')}
            </div>
          </div>

          {/* Location Info - Only show to buyers */}
          {profile?.role !== 'seller' && (
            <div>
              <h3 className="text-sm font-semibold opacity-60 uppercase tracking-wider mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Joylashuv (Location)
              </h3>
              <ProfileLocation profile={profile} />
            </div>
          )}

          {/* Language Selection */}
          <div>
            <h3 className="text-sm font-semibold opacity-60 uppercase tracking-wider mb-4">
              {t('profile.language')}
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'uz', label: "O'zbekcha" },
                { id: 'ru', label: "Русский" },
                { id: 'en', label: "English" }
              ].map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => setLanguage(lang.id as any)}
                  className={`relative p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                    language === lang.id
                      ? 'border-[var(--color-accent)] bg-purple-50 text-[var(--color-accent)]'
                      : 'border-black/10 hover:border-black/20 hover:bg-black/5'
                  }`}
                >
                  <span className="font-semibold text-sm">{lang.label}</span>
                  {language === lang.id && (
                    <div className="absolute top-2 right-2">
                      <Check className="w-4 h-4" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-black/5">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full justify-center px-4 py-3 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors font-semibold"
            >
              <LogOut className="w-4 h-4" />
              {t('profile.logout')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
