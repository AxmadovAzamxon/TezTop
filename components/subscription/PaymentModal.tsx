'use client'

import { useState, useEffect } from 'react'
import { Crown, CreditCard, ArrowRight, CheckCircle2, Copy, ShieldCheck, X, Loader2, Sparkles, QrCode } from 'lucide-react'
import { toast } from 'react-hot-toast'
import type { Profile, UserPaymentCard, PlatformPaymentSettings } from '@/types/database'
import {
  getUserCards,
  payWithLinkedCard,
  createP2PPaymentRequest,
  confirmP2PPayment,
  getPlatformPaymentSettings,
} from '@/app/actions/paymentCards'
import CardManager from './CardManager'
import { useRouter } from 'next/navigation'

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  profile?: Profile | null
  tier: 'pro' | 'premium'
  role: 'seller' | 'user'
}

export default function PaymentModal({
  isOpen,
  onClose,
  profile,
  tier,
  role,
}: PaymentModalProps) {
  const [tab, setTab] = useState<'card' | 'p2p' | 'promo'>('card')
  const [selectedCardId, setSelectedCardId] = useState<string>('')
  const [cards, setCards] = useState<UserPaymentCard[]>([])
  const [loading, setLoading] = useState(false)
  const [platformSettings, setPlatformSettings] = useState<PlatformPaymentSettings | null>(null)
  const [p2pReference, setP2pReference] = useState<string>('')
  const [p2pStep, setP2pStep] = useState<'details' | 'confirm'>('details')
  const router = useRouter()

  const price = role === 'seller' ? 149000 : 49000
  const title = role === 'seller' ? 'TEZTOP Business Pro' : 'TEZTOP Premium'

  useEffect(() => {
    if (isOpen) {
      loadInitialData()
    }
  }, [isOpen])

  const loadInitialData = async () => {
    setLoading(true)
    const [cardRes, settings] = await Promise.all([
      getUserCards(),
      getPlatformPaymentSettings(),
    ])
    if (cardRes.success) {
      setCards(cardRes.cards)
      const def = cardRes.cards.find(c => c.is_default) || cardRes.cards[0]
      if (def) setSelectedCardId(def.id)
    }
    setPlatformSettings(settings)
    setLoading(false)
  }

  if (!isOpen) return null

  const handlePayWithCard = async () => {
    if (!selectedCardId) {
      toast.error('Iltimos, to\'lov uchun kartani tanlang yoki yangi karta qo\'shing')
      return
    }

    setLoading(true)
    const res = await payWithLinkedCard({
      cardId: selectedCardId,
      tier,
      amount: price,
    })
    setLoading(false)

    if (res.success) {
      toast.success(res.message || 'Obuna muvaffaqiyatli faollashtirildi!')
      onClose()
      router.refresh()
      if (role === 'seller') {
        router.push('/seller/premium')
      } else {
        router.push('/premium')
      }
    } else {
      toast.error(res.error || 'To\'lovda xatolik yuz berdi')
    }
  }

  const handleStartP2P = async () => {
    setLoading(true)
    const res = await createP2PPaymentRequest({
      tier,
      amount: price,
    })
    setLoading(false)

    if (res.success && res.transaction) {
      setP2pReference(res.transaction.reference_code)
      if (res.platformSettings) setPlatformSettings(res.platformSettings)
      setP2pStep('confirm')
    } else {
      toast.error(res.error || 'Xatolik yuz berdi')
    }
  }

  const handleConfirmP2P = async () => {
    if (!p2pReference) return
    setLoading(true)
    const res = await confirmP2PPayment(p2pReference)
    setLoading(false)

    if (res.success) {
      toast.success(res.message || 'To\'lov tasdiqlandi!')
      onClose()
      router.refresh()
      if (role === 'seller') {
        router.push('/seller/premium')
      } else {
        router.push('/premium')
      }
    } else {
      toast.error(res.error || 'Tasdiqlashda xatolik')
    }
  }

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast.success(`${label} nusxalandi!`)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="card w-full max-w-xl p-6 sm:p-8 relative shadow-2xl animate-scale-up max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 opacity-60 hover:opacity-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title Header */}
        <div className="flex items-center gap-3 mb-4">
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

        {/* Tab Selection */}
        <div className="flex rounded-xl bg-gray-100 p-1 mb-6">
          <button
            type="button"
            onClick={() => setTab('card')}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              tab === 'card'
                ? 'bg-white shadow-sm text-[var(--color-accent)]'
                : 'text-gray-600 hover:text-black'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            Ulangan Karta (1-klik)
          </button>
          <button
            type="button"
            onClick={() => setTab('p2p')}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              tab === 'p2p'
                ? 'bg-white shadow-sm text-[var(--color-accent)]'
                : 'text-gray-600 hover:text-black'
            }`}
          >
            <QrCode className="w-4 h-4" />
            P2P O&apos;tkazma
          </button>
        </div>

        {/* TAB 1: Linked Card Payment */}
        {tab === 'card' && (
          <div className="space-y-6">
            <CardManager
              profile={profile}
              selectedCardId={selectedCardId}
              onCardSelect={(id) => setSelectedCardId(id)}
            />

            <button
              onClick={handlePayWithCard}
              disabled={loading || !selectedCardId}
              className="btn-primary w-full justify-center py-4 font-bold text-base shadow-lg shadow-[var(--color-accent)]/20"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  {new Intl.NumberFormat('uz-UZ').format(price)} so&apos;m to&apos;lash
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}

        {/* TAB 2: P2P Direct Card-to-Card Payment */}
        {tab === 'p2p' && (
          <div className="space-y-5">
            {p2pStep === 'details' ? (
              <>
                <div className="p-4 bg-purple-50/70 border border-purple-100 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-purple-900 font-bold uppercase tracking-wider">
                      Rasmiy Platforma Kartasi (P2P)
                    </span>
                    <span className="text-[10px] bg-purple-200 text-purple-800 font-bold px-2 py-0.5 rounded-full">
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
                      className="btn-secondary py-1.5 px-2.5 text-xs flex items-center gap-1"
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

                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs space-y-1">
                  <p className="font-bold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    Ko&apos;rsatma:
                  </p>
                  <p className="opacity-90">
                    1. Click, Payme, yoki bank ilovangiz orqali yuqoridagi kartaga {new Intl.NumberFormat('uz-UZ').format(price)} so&apos;m o&apos;tkazing.
                  </p>
                  <p className="opacity-90">
                    2. To&apos;lovni amalga oshirgach, quyidagi &ldquo;To&apos;lov qildim&rdquo; tugmasini bosing.
                  </p>
                  <p className="opacity-90 font-semibold text-amber-700">
                    3. Admin to&apos;lovingizni tekshirib, obunangizni 1-24 soat ichida faollashtiradi.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleStartP2P}
                  disabled={loading}
                  className="btn-primary w-full justify-center py-3.5 font-bold shadow-md"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'To\'lov qildim (So\'rov yuborish)'}
                </button>
              </>
            ) : (
              <div className="space-y-4">
                {/* Pending Verification State */}
                <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl text-center space-y-3">
                  <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center mx-auto">
                    <Loader2 className="w-7 h-7 text-amber-600 animate-spin" />
                  </div>
                  <h4 className="font-bold text-amber-950 text-lg">To&apos;lov Tekshiruvda</h4>
                  <div className="p-2.5 bg-white rounded-xl border border-amber-200 inline-block font-mono text-base font-bold text-amber-900 px-4 shadow-sm">
                    {p2pReference}
                  </div>
                  <div className="text-xs text-amber-800 space-y-1 text-left bg-amber-100/70 p-3 rounded-xl">
                    <p>✅ So&apos;rovingiz qabul qilindi va admin ko&apos;rib chiqmoqda.</p>
                    <p>⏰ Odatda <strong>1-24 soat</strong> ichida tekshiriladi.</p>
                    <p>📲 Tasdiqlangandan so&apos;ng obunangiz avtomatik faollashadi.</p>
                    <p className="text-amber-700 font-semibold">🔐 To&apos;lov kodi: <span className="font-mono">{p2pReference}</span> — saqlang!</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary w-full justify-center py-3 font-bold"
                >
                  Yopish (Tekshirilguncha kuting)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
