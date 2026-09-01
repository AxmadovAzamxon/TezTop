'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/lib/i18n/LanguageContext'
import { User } from '@supabase/supabase-js'
import { MapPin, User as UserIcon, Settings, LogOut, Check, Edit2, Loader2, Crown, MessageCircle } from 'lucide-react'
import ProfileLocation from './ProfileLocation'
import SupportChatModal from '@/components/chat/SupportChatModal'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'react-hot-toast'
import { useRouter } from 'next/navigation'

export default function ProfileClient({ user, profile }: { user: User; profile: any }) {
  const { t, language, setLanguage } = useLanguage()
  const [isEditing, setIsEditing] = useState(false)
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [saving, setSaving] = useState(false)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  const handleSaveName = async () => {
    if (!fullName.trim()) return
    setSaving(true)
    const { error } = await supabase.from('profiles').update({ full_name: fullName.trim() }).eq('id', user.id)
    setSaving(false)
    if (error) {
      toast.error(error.message)
    } else {
      toast.success(t('profile.saveSuccess' as any) || 'Saqlandi')
      setIsEditing(false)
      router.refresh()
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6">
      <div className="card overflow-hidden">
        <div className="p-8 border-b border-black/5 bg-gradient-to-r from-purple-50 to-white">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[var(--color-accent)] flex items-center justify-center text-white shadow-lg shrink-0">
              <UserIcon className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold font-heading mb-1">{t('profile.title')}</h1>
              <p className="text-sm opacity-60 mb-3">{user.email}</p>
              
              {isEditing ? (
                <div className="flex items-center gap-2 max-w-sm">
                  <input
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg border text-sm focus:border-[var(--color-accent)] outline-none"
                    placeholder={t('profile.fullName' as any) || 'Ism-familiya'}
                    autoFocus
                  />
                  <button onClick={handleSaveName} disabled={saving} className="btn-primary py-1.5 px-3 text-sm min-w-[80px]">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : (t('common.save') || 'Saqlash')}
                  </button>
                  <button onClick={() => { setIsEditing(false); setFullName(profile?.full_name || '') }} className="px-3 py-1.5 text-sm opacity-60 hover:opacity-100">
                    {t('common.cancel' as any) || 'Bekor qilish'}
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 group">
                  <span className="font-medium">{profile?.full_name || 'Foydalanuvchi'}</span>
                  <button onClick={() => setIsEditing(true)} className="p-1 opacity-0 group-hover:opacity-100 transition-opacity text-[var(--color-accent)] hover:bg-[var(--color-accent)]/10 rounded">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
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

          {/* Subscription Info */}
          <div className="bg-gradient-to-r from-[var(--color-accent)] to-purple-800 p-6 rounded-2xl text-white shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-400" />
                TEZTOP {profile?.user_subscription_tier === 'premium' && profile?.user_subscription_expires_at && new Date(profile.user_subscription_expires_at) > new Date() ? 'Premium' : 'Free'}
              </h3>
              {profile?.user_subscription_tier === 'premium' && profile?.user_subscription_expires_at && new Date(profile.user_subscription_expires_at) > new Date() && (
                <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full font-bold">
                  Faol
                </span>
              )}
            </div>

            <p className="text-sm opacity-90">
              {profile?.user_subscription_tier === 'premium' && profile?.user_subscription_expires_at && new Date(profile.user_subscription_expires_at) > new Date()
                ? 'Siz Premium tarifidasiz. Barcha AI funksiyalaridan foydalanishingiz mumkin.' 
                : 'Free tarifidasiz. Premiumga o\'tib, aqlli AI xarid yordamchisiga ega bo\'ling.'}
            </p>

            {profile?.user_subscription_tier === 'premium' && profile?.user_subscription_expires_at && new Date(profile.user_subscription_expires_at) > new Date() && (
              <div className="p-3 bg-black/20 rounded-xl text-xs space-y-1">
                <p className="opacity-90">
                  📅 Amal qilish muddati: <strong className="text-white">{new Date(profile.user_subscription_expires_at).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })}</strong>
                </p>
                <p className="text-yellow-300 font-semibold">
                  ⏳ Qolgan vaqt: {Math.max(0, Math.ceil((new Date(profile.user_subscription_expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))} kun
                </p>
              </div>
            )}

            <div>
              <Link 
                href="/subscription" 
                className="inline-block bg-white text-[var(--color-accent)] px-4 py-2 rounded-xl font-bold text-sm hover:bg-gray-50 transition-colors shadow-sm"
              >
                Obunani boshqarish / Yangilash
              </Link>
            </div>
          </div>

          {/* Location Info - Only show to buyers */}
          {profile?.role !== 'seller' && (
            <div>
              <h3 className="text-sm font-semibold opacity-60 uppercase tracking-wider mb-4 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {t('profile.location' as any) || 'Joylashuv (Location)'}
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

          <div className="pt-4 border-t border-black/5 space-y-3">
            <button
              onClick={() => setIsChatOpen(true)}
              className="flex items-center gap-2 w-full justify-center px-4 py-3 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors font-semibold border border-blue-100"
            >
              <MessageCircle className="w-4 h-4" />
              Yordam (Admin bilan aloqa)
            </button>

            <Link
              href="/seller/dashboard"
              className="flex items-center gap-2 w-full justify-center px-4 py-3 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors font-semibold"
            >
              <Crown className="w-4 h-4" />
              Sotuvchi paneliga o'tish
            </Link>

            <form action="/auth/signout" method="post">
              <button
                type="submit"
                className="flex items-center gap-2 w-full justify-center px-4 py-3 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors font-semibold"
              >
                <LogOut className="w-4 h-4" />
                {t('profile.logout')}
              </button>
            </form>
          </div>
        </div>
      </div>

      <SupportChatModal 
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        userId={user.id}
      />
    </div>
  )
}
