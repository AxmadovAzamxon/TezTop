'use client'

import { useState, useEffect } from 'react'
import { Crown, Copy, X, Loader2, Sparkles, QrCode } from 'lucide-react'
import { toast } from 'react-hot-toast'
import type { Profile, PlatformPaymentSettings } from '@/types/database'
import {
  createP2PPaymentRequest,
  getPlatformPaymentSettings,
} from '@/app/actions/paymentCards'
import { createClient } from '@/lib/supabase/client'
import { UploadCloud } from 'lucide-react'

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  profile?: Profile | null
  tier: 'pro' | 'premium'
  role: 'seller' | 'user'
  initialSettings?: PlatformPaymentSettings | null
}

export default function PaymentModal({
  isOpen,
  onClose,
  tier,
  role,
  initialSettings,
}: PaymentModalProps) {
  const [loading, setLoading] = useState(false)
  const [platformSettings, setPlatformSettings] = useState<PlatformPaymentSettings | null>(initialSettings || null)
  const [p2pReference, setP2pReference] = useState<string>('')
  const [p2pStep, setP2pStep] = useState<'details' | 'confirm'>('details')
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null)
  const supabase = createClient()

  const price = role === 'seller' ? 49000 : 19000
  const title = role === 'seller' ? 'TEZTOP Business Pro' : 'TEZTOP Premium'

  useEffect(() => {
    if (initialSettings) {
      setPlatformSettings(initialSettings)
    }
  }, [initialSettings])

  useEffect(() => {
    if (isOpen) {
      setP2pStep('details')
      setP2pReference('')
      setReceiptFile(null)
      setReceiptPreview(null)
      // loadSettings() - Data is now passed from server component
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleStartP2P = async () => {
    if (!receiptFile) {
      toast.error('Iltimos, to\'lov chekini yuklang!')
      return
    }

    setLoading(true)

    // First upload the receipt
    toast.loading('Chek yuklanmoqda...', { id: 'receipt-upload' })
    
    const fileExt = receiptFile.name.split('.').pop()
    const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`
    const filePath = `${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('receipts')
      .upload(filePath, receiptFile)

    toast.dismiss('receipt-upload')

    if (uploadError) {
      toast.error('Chekni yuklashda xatolik yuz berdi: ' + uploadError.message)
      setLoading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('receipts')
      .getPublicUrl(filePath)

    const receiptUrl = publicUrl

    const res = await createP2PPaymentRequest({
      tier,
      amount: price,
      receiptUrl
    })
    setLoading(false)

    if (res.success && res.transaction) {
      setP2pReference(res.transaction.reference_code)
      if (res.platformSettings) setPlatformSettings(res.platformSettings)
      setP2pStep('confirm')
      toast.success('To\'lov so\'rovi qabul qilindi!')
    } else {
      toast.error(res.error || 'Xatolik yuz berdi')
    }
  }

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${label} nusxalandi!`)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="card w-full max-w-lg p-6 sm:p-8 relative shadow-2xl animate-scale-up max-h-[90vh] overflow-y-auto bg-white">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 opacity-60 hover:opacity-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[var(--color-accent)] to-purple-600 flex items-center justify-center text-white shadow-md">
            <Crown className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-xl font-heading">{title}</h2>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-[var(--color-accent)]">
                {new Intl.NumberFormat('uz-UZ').format(price)} so&apos;m
              </span>
              <span className="text-xs opacity-60">/oylik obuna</span>
            </div>
          </div>
        </div>

        {/* P2P Direct Card-to-Card Payment Flow */}
        <div className="space-y-5">
          {p2pStep === 'details' ? (
            <>
              {/* Platform Card Details Card */}
              <div className="p-4 sm:p-5 bg-gradient-to-br from-purple-50 via-purple-50/50 to-white border border-purple-200 rounded-2xl space-y-3 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-purple-900 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                    Rasmiy Platforma Kartasi (P2P)
                  </span>
                  <span className="text-[10px] bg-purple-200 text-purple-800 font-bold px-2.5 py-0.5 rounded-full">
                    {platformSettings?.p2p_card_bank || 'TBC Bank'}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-purple-200 shadow-sm">
                  <span className="font-mono text-lg font-extrabold tracking-wider text-purple-950">
                    {platformSettings?.p2p_card_number || '8600 1234 5678 9012'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyToClipboard(
                        (platformSettings?.p2p_card_number || '8600 1234 5678 9012').replace(/\s/g, ''),
                        'Karta raqami'
                      )
                    }
                    className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1 hover:bg-purple-100"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Nusxalash
                  </button>
                </div>

                <div className="flex justify-between text-xs text-purple-900/80 font-medium px-1">
                  <span>Qabul qiluvchi:</span>
                  <span className="font-bold text-purple-950">
                    {platformSettings?.p2p_card_holder || 'TEZTOP RASMIY'}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-purple-900/80 font-medium px-1">
                  <span>To&apos;lov summasi:</span>
                  <span className="font-extrabold text-[var(--color-accent)] text-sm">
                    {new Intl.NumberFormat('uz-UZ').format(price)} so&apos;m
                  </span>
                </div>
              </div>

              {/* Instructions */}
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs space-y-1.5">
                <p className="font-bold flex items-center gap-1.5 text-amber-950">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  To&apos;lov yo&apos;riqnomasi:
                </p>
                <p className="opacity-90">
                  1. Click, Payme, yoki bank ilovangiz orqali yuqoridagi kartaga <strong>{new Intl.NumberFormat('uz-UZ').format(price)} so&apos;m</strong> o&apos;tkazing.
                </p>
                <p className="opacity-90">
                  2. O&apos;tkazma muvaffaqiyatli bo&apos;lgach, quyidagi &ldquo;To&apos;lov qildim&rdquo; tugmasini bosing.
                </p>
                <p className="opacity-90 font-semibold text-amber-800">
                  3. Admin to&apos;lovingizni tekshirib, obunangizni 1-24 soat ichida faollashtiradi.
                </p>
              </div>

              {/* Receipt Upload */}
              <div className="space-y-3">
                <label className="font-bold text-sm">To&apos;lov Cheki (Skrinshot) *</label>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center hover:bg-gray-50 transition-colors relative">
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        if (file.size > 4 * 1024 * 1024) {
                          toast.error('Fayl hajmi 4MB dan oshmasligi kerak')
                          return
                        }
                        setReceiptFile(file)
                        setReceiptPreview(URL.createObjectURL(file))
                      }
                    }}
                  />
                  {receiptPreview ? (
                    <div className="relative aspect-video max-h-40 mx-auto rounded-lg overflow-hidden border">
                      <img src={receiptPreview} alt="Receipt Preview" className="w-full h-full object-contain bg-gray-100" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <span className="text-white text-xs font-bold">Boshqa chek tanlash</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-500 space-y-2 py-4">
                      <UploadCloud className="w-8 h-8 opacity-70" />
                      <span className="text-sm font-medium">To&apos;lov chekini shu yerga yuklang</span>
                      <span className="text-xs opacity-70">JPG, PNG (Max 4MB)</span>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleStartP2P}
                disabled={loading || !receiptFile}
                className="btn-primary w-full justify-center py-4 font-bold shadow-lg shadow-[var(--color-accent)]/20 text-sm"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'To\'lov qildim (Chek bilan yuborish)'}
              </button>
            </>
          ) : (
            <div className="space-y-4">
              {/* Pending Verification State */}
              <div className="p-6 bg-amber-50 border border-amber-200 rounded-2xl text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center mx-auto">
                  <Loader2 className="w-7 h-7 text-amber-600 animate-spin" />
                </div>
                <h4 className="font-bold text-amber-950 text-lg">To&apos;lov So&apos;rovingiz Yuborildi</h4>
                <div className="p-3 bg-white rounded-xl border border-amber-300 inline-block font-mono text-base font-bold text-amber-900 px-5 shadow-sm">
                  {p2pReference}
                </div>
                <div className="text-xs text-amber-800 space-y-1.5 text-left bg-amber-100/70 p-3.5 rounded-xl mt-2">
                  <p>✅ So&apos;rovingiz qabul qilindi va admin ko&apos;rib chiqmoqda.</p>
                  <p>⏰ Odatda <strong>1-24 soat</strong> ichida tekshiriladi.</p>
                  <p>📲 Tasdiqlangandan so&apos;ng obunangiz avtomatik faollashadi.</p>
                  <p className="text-amber-900 font-semibold">🔐 To&apos;lov kodi: <span className="font-mono">{p2pReference}</span></p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="btn-secondary w-full justify-center py-3 font-bold text-sm"
              >
                Yopish (Tasdiqlanishini kuting)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
