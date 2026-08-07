'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { MapPin } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types/database'
import { useLanguage } from '@/lib/i18n/LanguageContext'

export default function ProfileLocation({ profile }: { profile: Profile }) {
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const router = useRouter()
  const { t } = useLanguage()

  const saveLocation = async (latitude: number, longitude: number) => {
    const { error } = await supabase
      .from('profiles')
      .update({ latitude, longitude })
      .eq('id', profile.id)

    setLoading(false)
    if (error) {
      toast.error("Xatolik yuz berdi: " + error.message, { id: 'loc' })
    } else {
      toast.success("Joylashuv saqlandi!", { id: 'loc' })
      router.refresh()
    }
  }

  const hasLocation = profile.latitude && profile.longitude

  useEffect(() => {
    if (!hasLocation) {
      // Silently try to get location via IP without prompting the user
      fetch('https://ipapi.co/json/')
        .then(res => res.json())
        .then(data => {
          if (data && data.latitude && data.longitude) {
            saveLocation(data.latitude, data.longitude)
          }
        })
        .catch(() => {
          // Ignore error on silent auto-detect
        })
    }
  }, [hasLocation]) // eslint-disable-line react-hooks/exhaustive-deps

  const fallbackToIP = async () => {
    try {
      const res = await fetch('https://ipapi.co/json/')
      const data = await res.json()
      if (data && data.latitude && data.longitude) {
        saveLocation(data.latitude, data.longitude)
        return
      }
      throw new Error('IP dan aniqlab bo\'lmadi')
    } catch (err) {
      setLoading(false)
      toast.error("Joylashuvni aniqlab bo'lmadi.", { id: 'loc' })
    }
  }

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      toast.error(t('common.error' as any) || "Brauzeringiz joylashuvni aniqlashni qo'llab-quvvatlamaydi")
      return
    }

    setLoading(true)
    toast.loading(t('seller.store.locationDetecting' as any) || "Joylashuv aniqlanmoqda...", { id: 'loc' })
    
    // First try high accuracy (GPS), fallback to low accuracy (WiFi/IP), then fallback to ipapi
    navigator.geolocation.getCurrentPosition(
      (position) => saveLocation(position.coords.latitude, position.coords.longitude),
      () => {
        // GPS failed, try low accuracy (WiFi/IP based)
        navigator.geolocation.getCurrentPosition(
          (position) => saveLocation(position.coords.latitude, position.coords.longitude),
          () => {
            // Browser geolocation failed, try IP
            fallbackToIP()
          },
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
        )
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    )
  }

  return (
    <div className="card mb-6 p-5 border-2" style={{ borderColor: 'rgba(115, 66, 226, 0.1)' }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/10 flex items-center justify-center">
            <MapPin className="w-5 h-5" style={{ color: 'var(--color-accent)' }} />
          </div>
        <div>
            <p className="font-bold text-sm">{t('profile.location' as any) || "Mening Joylashuvim"}</p>
            <p className="text-xs opacity-60">
              {hasLocation ? (t('profile.locationFound' as any) || "Joylashuv aniqlangan") : (t('profile.locationFind' as any) || "Yaqin do'konlarni topish uchun")}
            </p>
          </div>
        </div>
        <button
          onClick={handleDetectLocation}
          disabled={loading}
          className="text-xs font-semibold px-3 py-2 rounded-lg transition-colors hover:bg-black/5 border"
        >
          {loading ? (t('common.switching' as any) || "Kuting...") : (hasLocation ? (t('common.refresh' as any) || "Yangilash") : (t('common.detect' as any) || "Aniqlash"))}
        </button>
      </div>
    </div>
  )
}
