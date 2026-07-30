'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Store, Save, MapPin, Phone, Clock, Truck } from 'lucide-react'
import { toast } from 'react-hot-toast'
import type { Store as StoreType } from '@/types/database'
import { useLanguage } from '@/lib/i18n/LanguageContext'

export default function StoreManagementPage() {
  const supabase = createClient()
  const router = useRouter()
  const { t } = useLanguage()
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
      const { data: claimsData } = await supabase.auth.getClaims()
      if (!claimsData?.claims) return
      const userId = claimsData.claims.sub as string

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

    const { data: claimsData } = await supabase.auth.getClaims()
    if (!claimsData?.claims) return
    const userId = claimsData.claims.sub as string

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
      toast.error(t('seller.store.saveError' as any) || "Do'kon ma'lumotlarini saqlashda xatolik: " + error.message)
    } else {
      toast.success(t('seller.store.saveSuccess' as any) || "Do'kon ma'lumotlari saqlandi!")
      router.refresh()
      if (!store) router.push('/seller/dashboard')
    }
  }

  const detectLocation = () => {
    if (!navigator.geolocation) {
      toast.error(t('seller.store.geoNotSupported' as any) || "Brauzeringiz joylashuvni aniqlashni qo'llab-quvvatlamaydi")
      return
    }
    toast.loading(t('seller.store.detecting' as any) || "Joylashuv aniqlanmoqda...", { id: 'loc' })

    const onSuccess = (position: GeolocationPosition) => {
      setForm(prev => ({
        ...prev,
        latitude: position.coords.latitude.toString(),
        longitude: position.coords.longitude.toString()
      }))
      toast.success(t('seller.store.geoSuccess' as any) || "Joylashuv aniqlandi!", { id: 'loc' })
    }

    // First try high accuracy (GPS), fallback to low accuracy (WiFi/IP)
    navigator.geolocation.getCurrentPosition(
      onSuccess,
      () => {
        // GPS failed, try low accuracy (WiFi/IP based)
        navigator.geolocation.getCurrentPosition(
          onSuccess,
          (error) => {
            let errMsg = error.message
            if (error.code === 1) errMsg = "Ruxsat berilmadi. Brauzer sozlamalaridan joylashuvga ruxsat bering."
            if (error.code === 2) errMsg = "Joylashuvni aniqlab bo'lmadi. Internet ulanganligini tekshiring."
            if (error.code === 3) errMsg = t('seller.store.geoTimeout' as any) || "Vaqt tugadi. Qaytadan urinib ko'ring."
            toast.error((t('seller.store.gpsError' as any) || "Joylashuv xatoligi: ") + errMsg, { id: 'loc' })
          },
          { enableHighAccuracy: false, timeout: 30000, maximumAge: 60000 }
        )
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }

  if (loading) {
    return <div className="text-center py-20 opacity-60">{t('common.loading' as any) || 'Yuklanmoqda...'}</div>
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-8 flex items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
        <Store className="w-6 h-6" style={{ color: 'var(--color-accent)' }} />
        {store ? (t('seller.store.edit' as any) || "Do'konni Tahrirlash") : (t('seller.store.create' as any) || "Do'kon Yaratish")}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card space-y-5">
          <h2 className="font-bold">{t('seller.store.basicInfo' as any) || "Asosiy ma'lumotlar"}</h2>

          <div>
            <label className="label">{t('seller.store.name' as any) || "Do'kon nomi"} *</label>
            <input
              className="input"
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder={t('seller.store.namePlaceholder' as any) || "Masalan: TechWorld"}
            />
          </div>

          <div>
            <label className="label">{t('seller.store.description' as any) || "Tavsif"}</label>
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
            {t('seller.store.contact' as any) || 'Aloqa'}
          </h2>

          <div>
            <label className="label">{t('seller.store.phone' as any) || 'Telefon'}</label>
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
              {t('seller.store.address' as any) || 'Manzil'}
            </h2>
            <button
              type="button"
              onClick={detectLocation}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors hover:bg-[var(--color-accent)] hover:text-white hover:border-transparent"
              style={{ color: 'var(--color-accent)', borderColor: 'var(--color-accent)' }}
            >
              {t('seller.store.detectLocation' as any) || 'Joriy joylashuvni aniqlash'}
            </button>
          </div>

          <div>
            <label className="label">{t('seller.store.address' as any) || 'Manzil'}</label>
            <input
              className="input"
              value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })}
              placeholder={t('seller.store.addressPlaceholder' as any) || "Toshkent sh., Chilonzor t., ..."}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">{t('seller.store.latitude' as any) || 'Kenglik (Latitude)'}</label>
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
              <label className="label">{t('seller.store.longitude' as any) || 'Uzunlik (Longitude)'}</label>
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
            {t('seller.store.workingHoursTitle' as any) || 'Ish vaqti va yetkazib berish'}
          </h2>

          <div>
            <label className="label">{t('seller.store.workingHours' as any) || 'Ish vaqti'}</label>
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
            <span className="text-sm font-medium">{t('seller.store.delivery' as any) || 'Yetkazib berish mavjud'}</span>
          </label>
        </div>

        <button type="submit" disabled={saving} className="btn-primary w-full justify-center">
          <Save className="w-4 h-4" />
          {saving ? (t('seller.store.saving' as any) || 'Saqlanmoqda...') : (store ? (t('seller.store.save' as any) || 'Saqlash') : (t('seller.store.createStoreBtn' as any) || "Do'kon Yaratish"))}
        </button>
      </form>
    </div>
  )
}
