'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Icon } from '@/components/ui/Icon'
import type { Profile } from '@/types/database'
import { switchRole } from '@/app/actions/role'
import { toast } from 'react-hot-toast'
import { useLanguage } from '@/lib/i18n/LanguageContext'

export default function UserNavbar({ profile }: { profile: Profile | null }) {
  const pathname = usePathname()
  const router = useRouter()
  const [switching, setSwitching] = useState(false)
  const { t } = useLanguage()

  const navItems = [
    { href: '/home', label: t('nav.home'), icon: 'solar:home-2-linear' },
    { href: '/search', label: t('nav.search'), icon: 'solar:minimalistic-magnifer-linear' },
    { href: '/favorites', label: t('nav.favorites'), icon: 'solar:heart-linear' },
    { href: '/profile', label: t('nav.profile'), icon: 'solar:user-linear' },
  ]

  const handleSwitchToSeller = async () => {
    try {
      setSwitching(true)
      toast.loading(t('common.switchingToSeller' as any) || "Sotuvchi bo'limiga o'tilmoqda...", { id: 'role-switch' })
      const path = await switchRole('seller')
      if (path) {
        toast.success(t('common.switchedToSeller' as any) || "Sotuvchi bo'limiga o'tildi!", { id: 'role-switch' })
        router.push(path)
      } else {
        toast.error(t('common.error' as any) || "Xatolik yuz berdi", { id: 'role-switch' })
      }
    } catch (e) {
      toast.error(t('common.error' as any) || "Xatolik yuz berdi", { id: 'role-switch' })
    } finally {
      setSwitching(false)
    }
  }

  return (
    <>
      {/* Desktop top navbar */}
      <nav className="hidden md:block fixed top-0 left-0 right-0 z-50 border-b shadow-xs" style={{ background: 'var(--color-bg-card)', borderColor: 'var(--color-border)' }}>
        <div className="max-w-[1280px] mx-auto px-8 h-16 flex items-center justify-between">
          <Link href="/home" className="flex items-center gap-2">
            <img src="/logo.png" alt="TezTop Logo" className="w-8 h-8 object-contain drop-shadow-sm hover:scale-105 transition-transform" />
            <span className="font-bold text-lg" style={{ fontFamily: 'var(--font-heading)' }}>TEZTOP</span>
          </Link>

          <div className="flex items-center gap-1">
            {navItems.map(({ href, label, icon }) => {
              const isActive = pathname === href || pathname.startsWith(href + '/')
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[var(--color-accent)]/10 text-[var(--color-accent)] font-semibold'
                      : 'opacity-60 hover:opacity-100 hover:bg-black/5'
                  }`}
                >
                  <Icon name={isActive ? icon.replace('linear', 'bold') : icon} className="w-4 h-4" />
                  {label}
                </Link>
              )
            })}
          </div>

          <div className="flex items-center gap-4">
            {/* Admin Panel Button if profile is admin */}
            {profile?.role === 'admin' && (
              <Link
                href="/admin/payments"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 border border-amber-500/30 hover:bg-amber-500/20 transition-all"
                title="Admin To'lovlar Paneli"
              >
                <Icon name="solar:shield-check-bold" className="w-3.5 h-3.5 text-amber-500" />
                <span>Admin</span>
              </Link>
            )}

            {/* Mode Switcher Button */}
            <button
              onClick={handleSwitchToSeller}
              disabled={switching}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all hover:scale-105"
              style={{
                borderColor: 'var(--color-accent)',
                color: 'var(--color-accent)',
                background: 'rgba(115, 66, 226, 0.06)',
              }}
              title={t('common.switchToSeller' as any) || "Sotuvchi bo'limiga o'tish"}
            >
              <Icon name="solar:shop-linear" className="w-3.5 h-3.5" />
              <span>{switching ? (t('common.switching' as any) || "O'tilmoqda...") : (t('common.sellerMode' as any) || "Sotuvchi bo'limi")}</span>
              <Icon name="solar:transfer-horizontal-linear" className="w-3 h-3 opacity-60" />
            </button>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium opacity-80">{profile?.full_name || 'User'}</span>
              <div className="w-8 h-8 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center">
                <Icon name="solar:user-bold" className="w-4 h-4 text-[var(--color-accent)]" />
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile bottom navbar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t" style={{ background: 'var(--color-bg-card)', borderColor: 'var(--color-border)' }}>
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.map(({ href, label, icon }) => {
            const isActive = pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
                  isActive ? 'text-[var(--color-accent)] font-semibold' : 'opacity-50'
                }`}
              >
                <Icon name={isActive ? icon.replace('linear', 'bold') : icon} className="w-5 h-5" />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            )
          })}
          <button
            onClick={handleSwitchToSeller}
            disabled={switching}
            className="flex flex-col items-center gap-1 py-1 px-3 rounded-xl opacity-70 text-[var(--color-accent)]"
          >
            <Icon name="solar:shop-linear" className="w-5 h-5" />
            <span className="text-[10px] font-medium">{t('common.seller' as any) || 'Sotuvchi'}</span>
          </button>
        </div>
      </nav>

      {/* Desktop spacer */}
      <div className="hidden md:block h-16" />
    </>
  )
}
