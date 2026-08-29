'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Icon } from '@/components/ui/Icon'
import { useState } from 'react'
import type { Profile } from '@/types/database'
import { switchRole } from '@/app/actions/role'
import { toast } from 'react-hot-toast'

import { useLanguage } from '@/lib/i18n/LanguageContext'
export default function SellerSidebar({ profile, hasStore }: { profile: Profile; hasStore: boolean }) {
  const pathname = usePathname()
  const router = useRouter()
  const { t } = useLanguage()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [switching, setSwitching] = useState(false)

  const navItems = [
    { href: '/seller/dashboard', label: t('seller.sidebar.dashboard' as any) || 'Asosiy sahifa', icon: 'solar:widget-linear' },
    { href: '/seller/store', label: t('seller.sidebar.store' as any) || "Do'kon ma'lumotlari", icon: 'solar:shop-linear' },
    { href: '/seller/products', label: t('seller.sidebar.products' as any) || 'Mahsulotlar', icon: 'solar:box-linear' },
    { href: '/seller/premium', label: 'Pro Analitika', icon: 'solar:chart-square-linear' },
    { href: '/seller/subscription', label: t('nav.subscription' as any) || 'Obunalar', icon: 'solar:crown-star-linear' },
    { href: '/seller/settings', label: t('seller.sidebar.settings' as any) || 'Sozlamalar', icon: 'solar:settings-linear' },
  ]

  const handleSwitchToUser = async () => {
    try {
      setSwitching(true)
      toast.loading(t('common.switchingToUser' as any) || "Xaridor bo'limiga o'tilmoqda...", { id: 'role-switch' })
      const path = await switchRole('user')
      if (path) {
        toast.success(t('common.switchedToUser' as any) || "Xaridor bo'limiga o'tildi!", { id: 'role-switch' })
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

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="p-6 border-b" style={{ borderColor: 'var(--color-border)' }}>
        <Link href="/seller/dashboard" className="flex items-center gap-2">
          <img src="/logo.png" alt="TezTop Logo" className="w-8 h-8 object-contain drop-shadow-sm hover:scale-105 transition-transform" />
          <div>
            <span className="font-bold text-sm" style={{ fontFamily: 'var(--font-heading)' }}>TEZTOP</span>
            <span className="block text-[10px] opacity-50">Seller Dashboard</span>
          </div>
        </Link>
      </div>

      {/* Nav items */}
      <nav className="p-4 space-y-1 flex-1">
        {navItems.map(({ href, label, icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/')
          const disabled = !hasStore && href === '/seller/products'

          return (
            <Link
              key={href}
              href={disabled ? '/seller/store' : href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-[var(--color-accent)]/10 text-[var(--color-accent)] font-semibold'
                  : disabled
                  ? 'opacity-30 cursor-not-allowed'
                  : 'opacity-60 hover:opacity-100 hover:bg-black/5'
              }`}
            >
              <Icon name={isActive ? icon.replace('linear', 'bold') : icon} className="w-5 h-5" />
              {label}
            </Link>
          )
        })}

        {/* Mode Switcher inside sidebar */}
        <div className="pt-4 mt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
          <button
            onClick={handleSwitchToUser}
            disabled={switching}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-semibold border transition-all hover:scale-[1.02]"
            style={{
              borderColor: 'var(--color-border)',
              background: 'var(--color-bg-muted)',
            }}
          >
            <div className="flex items-center gap-2">
              <Icon name="solar:user-bold" className="w-4 h-4 text-[var(--color-accent)]" />
              <span>{switching ? (t('common.switching' as any) || "O'tilmoqda...") : (t('common.userMode' as any) || "Xaridor bo'limi")}</span>
            </div>
            <Icon name="solar:transfer-horizontal-linear" className="w-3.5 h-3.5 opacity-50" />
          </button>
        </div>
      </nav>

      {/* User info */}
      <div className="p-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center text-xs font-bold" style={{ color: 'var(--color-accent)' }}>
            {profile.full_name?.[0] || 'S'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">{profile.full_name || 'Seller'}</p>
            <p className="text-[10px] opacity-50">{t('common.sellerPanel' as any) || 'Sotuvchi paneli'}</p>
          </div>
        </div>
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-sm text-red-500 hover:bg-red-50 transition-colors"
          >
            <Icon name="solar:logout-2-linear" className="w-4 h-4" />
            {t('profile.logout' as any) || 'Chiqish'}
          </button>
        </form>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-white shadow-lg"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <Icon name="solar:close-circle-linear" className="w-5 h-5" /> : <Icon name="solar:hamburger-menu-linear" className="w-5 h-5" />}
      </button>

      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-64 border-r"
        style={{ background: 'var(--color-bg-card)', borderColor: 'var(--color-border)' }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30" onClick={() => setMobileOpen(false)} />
          <aside
            className="fixed left-0 top-0 bottom-0 w-64 z-50 flex flex-col"
            style={{ background: 'var(--color-bg-card)' }}
          >
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  )
}
