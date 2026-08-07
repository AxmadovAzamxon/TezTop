'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Store, Save, MapPin, Phone, Clock, Truck } from 'lucide-react'
import { toast } from 'react-hot-toast'
import type { Store as StoreType } from '@/types/database'
import { useLanguage } from '@/lib/i18n/LanguageContext'

export default function StoreManagementPage() {
  const { t } = useLanguage()
  const supabase = createClient()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [store, setStore] = useState<StoreType | null>(null)
  const [form, setForm] = useState({
    name: '', description: '', phone: '', address: '',
    latitude: '', longitude: '',
    delivery_available: false,
    working_hours: 'Dushanba-Juma: 09:00-18:00, Shanba: 09:00-15:00, Yakshanba: Dam olish',
  })

  useEffect(() => {
    async function loadStore() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const userId = user.id as string

      const { data } = await supabase
        .from('stores')
        .select('*')
        .eq('seller_id', userId)
        .single()

      if (data) {
        setStore(data)
        
        // Parse the stored working_hours. It might be an object {"text": "..."} or plain text string or old JSON object
        let parsedHours = ''
        if (data.working_hours) {
          if (typeof data.working_hours === 'string') {
            parsedHours = data.working_hours
          } else if (data.working_hours.text) {
            parsedHours = data.working_hours.text
          } else {
            // Convert old JSON object to string for display
            parsedHours = Object.entries(data.working_hours).map(([k, v]) => `${k}: ${v}`).join(', ')
          }
        }

        setForm({
          name: data.name || '',
          description: data.description || '',
          phone: data.phone || '',
          address: data.address || '',
          latitude: data.latitude?.toString() || '',
          longitude: data.longitude?.toString() || '',
          delivery_available: data.delivery_available || false,
          working_hours: parsedHours,
        })
      }
      setLoading(false)
    }
    loadStore()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const userId = user.id as string

    // Store as a JSON object with a text field so it works with JSONB column
    const workingHoursObj = { text: form.working_hours }

    const storeData = {
      seller_id: userId,
      name: form.name,
      description: form.description || null,
      phone: form.phone || null,
      address: form.address || null,
      latitude: form.latitude ? parseFloat(form.latitude) : null,
      longitude: form.longitude ? parseFloat(form.longitude) : null,
      delivery_available: form.delivery_available,
      working_hours: workingHoursObj,
    }

    let error = null
    if (store) {
      const res = await supabase.from('stores').update(storeData).eq('id', store.id)
      error = res.error
    } else {
      const res = await supabase.from('stores').insert(storeData)
      error = res.error
    }

    setSaving(false)
    if (error) {
      toast.error("Do'kon ma'lumotlarini saqlashda xatolik: " + error.message)
    } else {
      toast.success("Do'kon ma'lumotlari saqlandi!")
      router.refresh()
      if (!store) router.push('/seller/dashboard')
    }
  }

  const detectLocation = () => {
    if (!navigator.geolocation) {
      toast.error(t('common.error' as any) || "Brauzeringiz joylashuvni aniqlashni qo'llab-quvvatlamaydi")
      return
    }
    toast.loading(t('seller.store.locationDetecting' as any) || "Joylashuv aniqlanmoqda...", { id: 'loc' })

    const onSuccess = (position: GeolocationPosition) => {
      setForm(prev => ({
        ...prev,
        latitude: position.coords.latitude.toString(),
        longitude: position.coords.longitude.toString()
      }))
      toast.success(t('seller.store.locationDetectBtn' as any) || "Joylashuv aniqlandi!", { id: 'loc' })
    }

    const fallbackToIP = async () => {
      try {
        const res = await fetch('https://ipapi.co/json/')
        const data = await res.json()
        if (data && data.latitude && data.longitude) {
          onSuccess({ coords: { latitude: data.latitude, longitude: data.longitude } } as any)
          return
        }
        throw new Error('IP dan aniqlab bo\'lmadi')
      } catch (err) {
        toast.error("Joylashuvni aniqlab bo'lmadi. Iltimos, manzilni o'zingiz yozing.", { id: 'loc' })
      }
    }

    // First try high accuracy (GPS), fallback to low accuracy (WiFi/IP), then fallback to ipapi
    navigator.geolocation.getCurrentPosition(
      onSuccess,
      () => {
        // GPS failed, try low accuracy (WiFi/IP based)
        navigator.geolocation.getCurrentPosition(
          onSuccess,
          () => {
            // Browser geolocation failed completely, fallback to IP API
            fallbackToIP()
          },
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
        )
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    )
  }

  const searchAddress = async () => {
    if (!form.address.trim()) {
      toast.error("Iltimos, manzilni kiriting")
      return
    }
    toast.loading("Manzil qidirilmoqda...", { id: 'geocode' })
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(form.address)}`)
      const data = await res.json()
      if (data && data.length > 0) {
        const { lat, lon } = data[0]
        setForm(prev => ({ ...prev, latitude: lat, longitude: lon }))
        toast.success("Manzil topildi!", { id: 'geocode' })
      } else {
        toast.error("Manzil topilmadi, iltimos to'liqroq yozing", { id: 'geocode' })
      }
    } catch (error) {
      toast.error("Qidirishda xatolik yuz berdi", { id: 'geocode' })
    }
  }

  if (loading) {
    return <div className="text-center py-20 opacity-60">Yuklanmoqda...</div>
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-8 flex items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
        <Store className="w-6 h-6" style={{ color: 'var(--color-accent)' }} />
        {store ? t('seller.sidebar.store' as any) : t('seller.store.create' as any) || "Do'kon Yaratish"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card space-y-5">
          <h2 className="font-bold">{t('seller.store.basicInfo' as any) || "Asosiy ma'lumotlar"}</h2>

          <div>
            <label className="label">{t('seller.store.namePlaceholder' as any) || "Do'kon nomi"} *</label>
            <input
              className="input"
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder={t('seller.store.namePlaceholder' as any) || "Do'kon nomi"}
            />
          </div>

          <div>
            <label className="label">{t('seller.store.descPlaceholder' as any) || "Do'kon haqida qisqacha"}</label>
            <textarea
              className="input min-h-[100px] resize-y"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder={t('seller.store.descPlaceholder' as any) || "Do'koningiz haqida..."}
            />
          </div>
        </div>

        <div className="card space-y-5">
          <h2 className="font-bold flex items-center gap-2">
            <Phone className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
            {t('seller.store.contact' as any) || "Aloqa ma'lumotlari"}
          </h2>

          <div>
            <label className="label">{t('seller.store.phonePlaceholder' as any) || "Telefon raqam"}</label>
            <input
              className="input"
              type="tel"
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
              placeholder="+998 90 123 45 67"
            />
          </div>
        </div>

        <div className="card space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold flex items-center gap-2">
              <MapPin className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
              {t('seller.store.locationTitle' as any) || "Manzil"}
            </h2>
            <button
              type="button"
              onClick={detectLocation}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors hover:bg-[var(--color-accent)] hover:text-white hover:border-transparent"
              style={{ color: 'var(--color-accent)', borderColor: 'var(--color-accent)' }}
            >
              {t('seller.store.locationDetectBtn' as any) || "Joriy joylashuvni aniqlash"}
            </button>
          </div>

          <div>
            <label className="label">{t('seller.store.location' as any) || "Manzil"}</label>
            <div className="flex gap-2">
              <input
                className="input flex-1"
                value={form.address}
                onChange={e => setForm({ ...form, address: e.target.value })}
                onKeyDown={e => { if(e.key === 'Enter') { e.preventDefault(); searchAddress(); } }}
                placeholder="Toshkent sh., Chilonzor t., ..."
              />
              <button 
                type="button" 
                onClick={searchAddress}
                className="btn-primary py-2 px-4 whitespace-nowrap bg-black text-white rounded-xl"
              >
                Xaritadan topish
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Kenglik (Latitude)</label>
              <input
                className="input"
                type="number"
                step="any"
                value={form.latitude}
                onChange={e => setForm({ ...form, latitude: e.target.value })}
                placeholder="41.2995"
              />
            </div>
            <div>
              <label className="label">Uzunlik (Longitude)</label>
              <input
                className="input"
                type="number"
                step="any"
                value={form.longitude}
                onChange={e => setForm({ ...form, longitude: e.target.value })}
                placeholder="69.2401"
              />
            </div>
          </div>

          {form.latitude && form.longitude && !isNaN(Number(form.latitude)) && !isNaN(Number(form.longitude)) && (
            <div className="mt-4 rounded-xl overflow-hidden border border-gray-100 shadow-sm">
              <iframe 
                width="100%" 
                height="180" 
                frameBorder="0" 
                scrolling="no" 
                marginHeight={0} 
                marginWidth={0} 
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(form.longitude) - 0.01}%2C${Number(form.latitude) - 0.01}%2C${Number(form.longitude) + 0.01}%2C${Number(form.latitude) + 0.01}&layer=mapnik&marker=${form.latitude}%2C${form.longitude}`} 
                className="w-full"
                style={{ border: 'none' }}
              ></iframe>
            </div>
          )}
        </div>

        <div className="card space-y-5">
          <h2 className="font-bold flex items-center gap-2">
            <Clock className="w-4 h-4" style={{ color: 'var(--color-accent)' }} />
            {t('seller.store.workingHoursTitle' as any) || "Ish vaqti va yetkazib berish"}
          </h2>

          <div>
            <label className="label">{t('seller.store.workingHoursTitle' as any) || "Ish vaqti"}</label>
            <textarea
              className="input min-h-[80px] font-mono text-sm"
              value={form.working_hours}
              onChange={e => setForm({ ...form, working_hours: e.target.value })}
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.delivery_available}
              onChange={e => setForm({ ...form, delivery_available: e.target.checked })}
              className="w-5 h-5 rounded accent-[var(--color-accent)]"
            />
            <Truck className="w-4 h-4 opacity-60" />
            <span className="text-sm font-medium">{t('seller.store.delivery' as any) || "Yetkazib berish mavjud"}</span>
          </label>
        </div>

        <button type="submit" disabled={saving} className="btn-primary w-full justify-center">
          <Save className="w-4 h-4" />
          {saving ? '...' : (store ? t('common.save' as any) || 'Saqlash' : t('seller.store.create' as any) || "Do'kon Yaratish")}
        </button>
      </form>
    </div>
  )
}
