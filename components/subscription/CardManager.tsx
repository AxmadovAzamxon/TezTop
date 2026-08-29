'use client'

import { useState, useEffect } from 'react'
import { CreditCard, Plus, Trash2, CheckCircle2, ShieldCheck, AlertCircle, RefreshCw, X, Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import type { UserPaymentCard, Profile } from '@/types/database'
import {
  getUserCards,
  addPaymentCard,
  deletePaymentCard,
  setDefaultPaymentCard,
  toggleAutoRenew,
  cancelSubscription,
} from '@/app/actions/paymentCards'
import { useRouter } from 'next/navigation'

interface CardManagerProps {
  profile?: Profile | null
  onCardSelect?: (cardId: string) => void
  selectedCardId?: string
}

export default function CardManager({ profile, onCardSelect, selectedCardId }: CardManagerProps) {
  const [cards, setCards] = useState<UserPaymentCard[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [autoRenew, setAutoRenew] = useState<boolean>(profile?.auto_renew ?? false)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const router = useRouter()

  // New Card Form State
  const [cardNumber, setCardNumber] = useState('')
  const [cardHolder, setCardHolder] = useState('')
  const [expDate, setExpDate] = useState('')

  // Load cards on mount
  useEffect(() => {
    loadCards()
  }, [])

  useEffect(() => {
    if (profile?.auto_renew !== undefined && profile?.auto_renew !== null) {
      setAutoRenew(profile.auto_renew)
    }
  }, [profile?.auto_renew])

  const loadCards = async () => {
    setLoading(true)
    const res = await getUserCards()
    if (res.success) {
      setCards(res.cards)
      if (res.cards.length > 0 && !selectedCardId && onCardSelect) {
        const defaultCard = res.cards.find(c => c.is_default) || res.cards[0]
        onCardSelect(defaultCard.id)
      }
    }
    setLoading(false)
  }

  // Format Card Number (XXXX XXXX XXXX XXXX)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16)
    const formatted = raw.replace(/(\d{4})(?=\d)/g, '$1 ')
    setCardNumber(formatted)
  }

  // Format Expiration Date (MM/YY)
  const handleExpDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/\D/g, '').slice(0, 4)
    if (raw.length >= 3) {
      raw = `${raw.slice(0, 2)}/${raw.slice(2)}`
    }
    setExpDate(raw)
  }

  // Add Card Submit
  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    const cleanedPan = cardNumber.replace(/\s+/g, '')
    const expParts = expDate.split('/')
    if (expParts.length !== 2) {
      toast.error('Muddati MM/YY formatida bolishi kerak (masalan: 12/28)')
      setSubmitting(false)
      return
    }

    const res = await addPaymentCard({
      cardNumber: cleanedPan,
      cardHolder: cardHolder.trim(),
      expMonth: expParts[0],
      expYear: expParts[1],
    })

    setSubmitting(false)

    if (res.success && res.card) {
      toast.success('Karta muvaffaqiyatli ulandi!')
      setShowAddModal(false)
      setCardNumber('')
      setCardHolder('')
      setExpDate('')
      loadCards()
      if (onCardSelect) onCardSelect(res.card.id)
      router.refresh()
    } else {
      toast.error(res.error || 'Kartani saqlashda xatolik')
    }
  }

  // Delete Card
  const handleDeleteCard = async (cardId: string) => {
    if (!confirm('Haqiqatan ham bu kartani o\'chirmoqchimisiz?')) return
    setDeletingId(cardId)
    const res = await deletePaymentCard(cardId)
    setDeletingId(null)

    if (res.success) {
      toast.success('Karta o\'chirildi')
      loadCards()
      router.refresh()
    } else {
      toast.error(res.error || 'O\'chirishda xatolik')
    }
  }

  // Set Default Card
  const handleSetDefault = async (cardId: string) => {
    const res = await setDefaultPaymentCard(cardId)
    if (res.success) {
      toast.success('Asosiy to\'lov kartasi o\'zgartirildi')
      loadCards()
      if (onCardSelect) onCardSelect(cardId)
      router.refresh()
    } else {
      toast.error(res.error || 'Xatolik')
    }
  }

  // Toggle Auto-Renewal
  const handleToggleAutoRenew = async () => {
    const nextState = !autoRenew
    setAutoRenew(nextState)
    const res = await toggleAutoRenew(nextState)
    if (res.success) {
      toast.success(nextState ? 'Avtomatik yangilash yoqildi' : 'Avtomatik yangilash o\'chirildi')
      router.refresh()
    } else {
      setAutoRenew(!nextState)
      toast.error(res.error || 'Xatolik yuz berdi')
    }
  }

  // Cancel Subscription
  const handleCancelSubscription = async () => {
    if (!confirm('Avtomatik obunani bekor qilmoqchimisiz? Joriy to\'langan muddat tugaguncha imkoniyatlar saqlanadi.')) return
    const res = await cancelSubscription()
    if (res.success) {
      setAutoRenew(false)
      toast.success(res.message)
      router.refresh()
    } else {
      toast.error(res.error || 'Xatolik yuz berdi')
    }
  }

  const getCardGradient = (type: string) => {
    switch (type) {
      case 'uzcard':
        return 'bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 text-white'
      case 'humo':
        return 'bg-gradient-to-r from-emerald-600 via-teal-700 to-cyan-900 text-white'
      case 'visa':
        return 'bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 text-white'
      case 'mastercard':
        return 'bg-gradient-to-r from-amber-700 via-orange-800 to-red-900 text-white'
      default:
        return 'bg-gradient-to-r from-gray-800 to-gray-950 text-white'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Add Card Button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-lg flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-[var(--color-accent)]" />
            Mening Kartalarim
          </h3>
          <p className="text-xs opacity-60">To&apos;lov va avtomatik obuna uchun ulangan kartalar</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-secondary py-2 px-3 text-xs flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4 text-[var(--color-accent)]" />
          Karta qo&apos;shish
        </button>
      </div>

      {/* Cards List */}
      {loading ? (
        <div className="text-center py-6 opacity-60 flex items-center justify-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--color-accent)]" />
          Kartalar yuklanmoqda...
        </div>
      ) : cards.length === 0 ? (
        <div className="card p-6 border-dashed text-center bg-gray-50/50">
          <CreditCard className="w-10 h-10 mx-auto mb-2 opacity-30 text-gray-400" />
          <p className="text-sm font-semibold mb-1">Ulangan kartalar mavjud emas</p>
          <p className="text-xs opacity-60 mb-4 max-w-sm mx-auto">
            Pro obunani 1-klikda to&apos;lash va boshqarish uchun Uzcard yoki Humo kartangizni ulang.
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary py-2 px-4 text-xs inline-flex items-center gap-1.5 mx-auto"
          >
            <Plus className="w-4 h-4" />
            Karta ulash
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {cards.map((card) => {
            const isSelected = selectedCardId === card.id

            return (
              <div
                key={card.id}
                onClick={() => onCardSelect?.(card.id)}
                className={`relative rounded-2xl p-5 shadow-sm transition-all cursor-pointer overflow-hidden border-2 ${
                  isSelected ? 'border-[var(--color-accent)] ring-2 ring-[var(--color-accent)]/20' : 'border-transparent'
                } ${getCardGradient(card.card_type)}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <span className="text-xs uppercase tracking-widest font-black opacity-90 px-2 py-0.5 rounded bg-white/20">
                    {card.card_type}
                  </span>
                  <div className="flex items-center gap-2">
                    {card.is_default && (
                      <span className="text-[10px] bg-emerald-500 text-white font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Asosiy
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={deletingId === card.id}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteCard(card.id)
                      }}
                      className="p-1 rounded-full bg-black/20 hover:bg-red-500 text-white transition-colors"
                      title="Kartani o'chirish"
                    >
                      {deletingId === card.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-lg tracking-widest font-mono font-bold mb-3">{card.card_pan_masked}</p>

                <div className="flex items-center justify-between text-xs opacity-90 font-medium">
                  <span className="truncate max-w-[140px] uppercase">{card.card_holder}</span>
                  <span>{card.exp_month}/{card.exp_year}</span>
                </div>

                {!card.is_default && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleSetDefault(card.id)
                    }}
                    className="mt-3 text-[11px] text-white/80 hover:text-white underline block"
                  >
                    Asosiy karta qilish
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Auto-Renewal Setting */}
      {profile && (
        <div className="card p-5 border border-[var(--color-border)] bg-gray-50/50 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h4 className="font-semibold text-sm flex items-center gap-1.5">
                <RefreshCw className="w-4 h-4 text-blue-600" />
                Avtomatik Obuna Yangilash (Auto-Renewal)
              </h4>
              <p className="text-xs opacity-70 mt-1 leading-relaxed max-w-lg">
                Agar yoqilgan bo&apos;lsa, obuna muddati tugagan kuni asosiy kartangizdan avtomatik to&apos;lanadi.
                Istalgan vaqtda buni o&apos;chirishingiz mumkin.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={autoRenew}
                onChange={handleToggleAutoRenew}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-accent)]"></div>
            </label>
          </div>

          {(profile.seller_subscription_tier === 'pro' || profile.user_subscription_tier === 'premium') && (
            <div className="pt-3 border-t border-black/5 flex items-center justify-between">
              <span className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                Faol obuna saqlanmoqda
              </span>
              <button
                type="button"
                onClick={handleCancelSubscription}
                className="text-xs text-red-600 hover:text-red-700 font-semibold hover:underline"
              >
                Obunani bekor qilish
              </button>
            </div>
          )}
        </div>
      )}

      {/* Add Card Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="card w-full max-w-md p-6 relative shadow-2xl animate-scale-up">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-100 opacity-60 hover:opacity-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-bold text-lg mb-1 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[var(--color-accent)]" />
              Yangi Karta Ulash
            </h3>
            <p className="text-xs opacity-60 mb-5">
              Uzcard, Humo, Visa yoki Mastercard kartangizni xavfsiz ulang.
            </p>

            <form onSubmit={handleAddCard} className="space-y-4">
              <div>
                <label className="label">Karta raqami *</label>
                <input
                  type="text"
                  required
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  className="input font-mono text-base tracking-wider"
                  placeholder="8600 0000 0000 0000"
                  maxLength={19}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Amal qilish muddati *</label>
                  <input
                    type="text"
                    required
                    value={expDate}
                    onChange={handleExpDateChange}
                    className="input font-mono text-center"
                    placeholder="MM/YY (12/28)"
                    maxLength={5}
                  />
                </div>
                <div>
                  <label className="label">Karta egasi *</label>
                  <input
                    type="text"
                    required
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                    className="input uppercase"
                    placeholder="ISM FAMILIYA"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-blue-800 text-xs">
                <ShieldCheck className="w-4 h-4 shrink-0 text-blue-600" />
                <span>
                  Karta ma&apos;lumotlaringiz 256-bit shifrlash orqali himoyalanadi va to&apos;liq saqlanmaydi.
                </span>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary flex-1 justify-center py-2.5"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary flex-1 justify-center py-2.5"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Kartani Saqlash'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
