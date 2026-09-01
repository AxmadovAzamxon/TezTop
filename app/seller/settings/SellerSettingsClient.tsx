'use client'

import { useState } from 'react'
import { Settings, User, Globe, Check, Edit2, Loader2, Store, Crown, LogOut } from 'lucide-react'
import { useLanguage } from '@/lib/i18n/LanguageContext'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import type { Profile } from '@/types/database'
import Link from 'next/link'
import SupportChatModal from '@/components/chat/SupportChatModal'
import { MessageCircle } from 'lucide-react'

interface SellerSettingsClientProps {
  user: any
  profile: Profile | null
  store: any
}

export default function SellerSettingsClient({ user, profile, store }: SellerSettingsClientProps) {
  const { t, language, setLanguage } = useLanguage()
  const [isEditingName, setIsEditingName] = useState(false)
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [savingName, setSavingName] = useState(false)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  const handleSaveName = async () => {
    if (!fullName.trim()) return
    setSavingName(true)
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim() })
      .eq('id', user.id)
    setSavingName(false)

    if (error) {
      toast.error(error.message)
    } else {
      toast.success(t('profile.saveSuccess' as any) || 'Saqlandi')
      setIsEditingName(false)
      router.refresh()
    }
  }

  const isPro =
    profile?.seller_subscription_tier === 'pro' &&
    profile?.seller_subscription_expires_at &&
    new Date(profile.seller_subscription_expires_at) > new Date()

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-heading flex items-center gap-2 mb-1">
          <Settings className="w-6 h-6 text-blue-600" />
          Sotuvchi Sozlamalari
        </h1>
        <p className="text-sm opacity-60">
          Sotuvchi profili, do&apos;kon ma&apos;lumotlari, Business Pro obunasi va til sozlamalari
        </p>
      </div>

      {/* 1. Profile & Account Info */}
      <div className="card p-6 space-y-6">
        <h3 className="text-base font-bold flex items-center gap-2 border-b pb-3">
          <User className="w-5 h-5 text-[var(--color-accent)]" />
          Shaxsiy Profil
        </h3>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="label">Ism-Familiya</label>
            {isEditingName ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="input flex-1 py-2 text-sm"
                  autoFocus
                />
                <button
                  onClick={handleSaveName}
                  disabled={savingName}
                  className="btn-primary py-2 px-3 text-xs"
                >
                  {savingName ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Saqlash'}
                </button>
                <button
                  onClick={() => {
                    setIsEditingName(false)
                    setFullName(profile?.full_name || '')
                  }}
                  className="btn-secondary py-2 px-3 text-xs"
                >
                  Bekor
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-200">
                <span className="font-medium text-sm">{profile?.full_name || 'Sotuvchi'}</span>
                <button
                  onClick={() => setIsEditingName(true)}
                  className="text-xs text-[var(--color-accent)] font-semibold hover:underline flex items-center gap-1"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  O&apos;zgartirish
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="label">Email Manzil</label>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-sm opacity-80 font-mono">
              {user.email}
            </div>
          </div>
        </div>

        {store && (
          <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Store className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-bold text-sm text-blue-950">{store.name}</p>
                <p className="text-xs text-blue-800 opacity-80">Do&apos;kon ma&apos;lumotlari va manzili</p>
              </div>
            </div>
            <Link href="/seller/store" className="btn-secondary py-1.5 px-3 text-xs bg-white">
              Do&apos;konni tahrirlash
            </Link>
          </div>
        )}
      </div>

      {/* 2. Subscription Status Overview */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="text-base font-bold flex items-center gap-2">
            <Crown className="w-5 h-5 text-blue-600" />
            Obuna Holati
          </h3>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${isPro ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'}`}>
            {isPro ? 'Business Pro (Faol)' : 'Free Tarif'}
          </span>
        </div>

        <p className="text-sm opacity-70">
          {isPro
            ? 'Siz Business Pro tarifidasiz. Barcha AI biznes analitika va narx monitoringi imkoniyatlaridan foydalanishingiz mumkin.'
            : "Siz Seller Free tarifidasiz. Kengaytirilgan AI analitika va narx monitoringi uchun Pro tarifga o'ting."}
        </p>

        {isPro && profile?.seller_subscription_expires_at && (
          <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-xl text-xs space-y-1 text-blue-950">
            <p className="opacity-90">
              📅 Amal qilish muddati: <strong className="font-bold">{new Date(profile.seller_subscription_expires_at).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</strong>
            </p>
            <p className="text-blue-700 font-bold">
              ⏳ Qolgan vaqt: {Math.max(0, Math.ceil((new Date(profile.seller_subscription_expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))} kun qoldi
            </p>
          </div>
        )}

        <div>
          <Link href="/seller/subscription" className="btn-primary py-2 px-4 text-xs inline-flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5" />
            Obunani Boshqarish / Yangilash
          </Link>
        </div>
      </div>

      {/* 3. Language Selection */}
      <div className="card p-6 space-y-4">
        <h3 className="text-base font-bold flex items-center gap-2 border-b pb-3">
          <Globe className="w-5 h-5 text-[var(--color-accent)]" />
          {t('profile.language') || 'Til sozlamalari'}
        </h3>

        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'uz', label: "O'zbekcha" },
            { id: 'ru', label: 'Русский' },
            { id: 'en', label: 'English' },
          ].map((lang) => (
            <button
              key={lang.id}
              onClick={() => setLanguage(lang.id as any)}
              className={`relative p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                language === lang.id
                  ? 'border-[var(--color-accent)] bg-purple-50 text-[var(--color-accent)] font-bold'
                  : 'border-black/10 hover:border-black/20 hover:bg-black/5 font-medium'
              }`}
            >
              <span className="text-sm">{lang.label}</span>
              {language === lang.id && (
                <div className="absolute top-2 right-2">
                  <Check className="w-4 h-4" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Logout and Role Switch Section */}
      <div className="pt-2 space-y-3">
        <button
          onClick={() => setIsChatOpen(true)}
          className="flex items-center gap-2 w-full justify-center px-4 py-3 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors font-semibold border border-blue-100 text-sm"
        >
          <MessageCircle className="w-4 h-4" />
          Yordam (Admin bilan aloqa)
        </button>

        <Link
          href="/home"
          className="flex items-center gap-2 w-full justify-center px-4 py-3 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors font-semibold text-sm"
        >
          <User className="w-4 h-4" />
          Xaridor paneliga o'tish
        </Link>
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="flex items-center gap-2 w-full justify-center px-4 py-3 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors font-semibold text-sm"
          >
            <LogOut className="w-4 h-4" />
            Tizimdan Chiqish
          </button>
        </form>
      </div>

      <SupportChatModal 
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        userId={user.id}
      />
    </div>
  )
}
