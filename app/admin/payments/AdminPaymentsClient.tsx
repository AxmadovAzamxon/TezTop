'use client'

import { useState } from 'react'
import { CheckCircle2, XCircle, Clock, CreditCard, User, Calendar, RefreshCw, AlertTriangle } from 'lucide-react'
import { adminConfirmPayment, adminRejectPayment } from '@/app/actions/paymentCards'
import { toast } from 'react-hot-toast'

interface Transaction {
  id: string
  reference_code: string
  user_id: string
  amount: number
  currency: string
  tier: string
  duration_days: number
  payment_method: string
  status: string
  created_at: string
  metadata: any
  user_email?: string
  user_name?: string
}

interface AdminPaymentsClientProps {
  transactions: Transaction[]
}

const STATUS_LABELS: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: 'Kutmoqda', color: 'text-gray-600 bg-gray-100', icon: Clock },
  pending_verification: { label: 'Tekshiruvda', color: 'text-amber-700 bg-amber-100', icon: Clock },
  completed: { label: 'Tasdiqlangan', color: 'text-emerald-700 bg-emerald-100', icon: CheckCircle2 },
  rejected: { label: 'Rad etilgan', color: 'text-red-700 bg-red-100', icon: XCircle },
}

export default function AdminPaymentsClient({ transactions }: AdminPaymentsClientProps) {
  const [filter, setFilter] = useState<'all' | 'pending_verification' | 'completed' | 'rejected'>('pending_verification')
  const [loading, setLoading] = useState<string | null>(null)
  const [rejectModal, setRejectModal] = useState<{ txId: string; refCode: string } | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const filtered = filter === 'all'
    ? transactions
    : transactions.filter(tx => tx.status === filter)

  const pendingCount = transactions.filter(tx => tx.status === 'pending_verification').length

  const handleConfirm = async (txId: string) => {
    setLoading(txId)
    try {
      const result = await adminConfirmPayment(txId)
      if (result.success) {
        toast.success(result.message || 'Tasdiqlandi!')
      } else {
        toast.error(result.error || 'Xatolik')
      }
    } catch {
      toast.error('Server xatoligi')
    } finally {
      setLoading(null)
    }
  }

  const handleReject = async () => {
    if (!rejectModal) return
    setLoading(rejectModal.txId)
    try {
      const result = await adminRejectPayment(rejectModal.txId, rejectReason || undefined)
      if (result.success) {
        toast.success('Rad etildi')
        setRejectModal(null)
        setRejectReason('')
      } else {
        toast.error(result.error || 'Xatolik')
      }
    } catch {
      toast.error('Server xatoligi')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-heading flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-[var(--color-accent)]" />
            To&apos;lovlar Boshqaruvi
          </h1>
          <p className="text-sm opacity-60 mt-1">P2P to&apos;lovlarni tasdiqlash yoki rad etish</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="btn-secondary py-2 px-3 text-xs flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Yangilash
        </button>
      </div>

      {/* Pending Alert */}
      {pendingCount > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <p className="text-sm font-semibold">
            {pendingCount} ta to&apos;lov sizning tasdiqlashingizni kutmoqda!
          </p>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {[
          { key: 'pending_verification', label: `Tekshiruvda (${pendingCount})` },
          { key: 'all', label: 'Barchasi' },
          { key: 'completed', label: 'Tasdiqlangan' },
          { key: 'rejected', label: 'Rad etilgan' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              filter === key
                ? 'bg-[var(--color-accent)] text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Transactions Table */}
      {filtered.length === 0 ? (
        <div className="card p-12 text-center opacity-50">
          <CreditCard className="w-10 h-10 mx-auto mb-3" />
          <p className="font-semibold">Bu bo&apos;limda to&apos;lovlar yo&apos;q</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(tx => {
            const statusInfo = STATUS_LABELS[tx.status] || STATUS_LABELS.pending
            const StatusIcon = statusInfo.icon
            const isPending = tx.status === 'pending_verification'
            const isLoading = loading === tx.id

            return (
              <div key={tx.id} className={`card p-5 border-l-4 ${isPending ? 'border-l-amber-400' : tx.status === 'completed' ? 'border-l-emerald-400' : tx.status === 'rejected' ? 'border-l-red-400' : 'border-l-gray-300'}`}>
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  {/* Info */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${statusInfo.color}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {statusInfo.label}
                      </span>
                      <span className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded-lg text-gray-700">
                        {tx.reference_code}
                      </span>
                      <span className="text-xs text-gray-500">
                        {tx.tier === 'pro' ? (tx.payment_method === 'p2p_card' ? '💳 P2P O\'tkazma' : '💳 Ulangan Karta') : ''}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs text-gray-700">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-gray-400" />
                        <span className="font-medium truncate max-w-[120px]">
                          {tx.user_name || tx.user_id?.slice(0, 8) + '...'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-gray-400" />
                        <span className="font-bold text-[var(--color-accent)]">
                          {tx.amount.toLocaleString()} so&apos;m
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        <span>{tx.duration_days} kun</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-gray-500">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{new Date(tx.created_at).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>

                    {tx.user_email && (
                      <p className="text-xs text-gray-500">Email: <span className="font-medium">{tx.user_email}</span></p>
                    )}

                    {tx.metadata?.user_confirmed_at && (
                      <p className="text-xs text-amber-700">
                        ⏰ Foydalanuvchi tasdiqladi: {new Date(tx.metadata.user_confirmed_at).toLocaleString('uz-UZ')}
                      </p>
                    )}
                    {tx.metadata?.admin_confirmed_at && (
                      <p className="text-xs text-emerald-700">
                        ✅ Admin tasdiqladi: {new Date(tx.metadata.admin_confirmed_at).toLocaleString('uz-UZ')}
                      </p>
                    )}
                    {tx.metadata?.rejection_reason && (
                      <p className="text-xs text-red-700">
                        ❌ Rad sababi: {tx.metadata.rejection_reason}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  {isPending && (
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => handleConfirm(tx.id)}
                        disabled={isLoading}
                        className="btn-primary py-2 px-4 text-xs flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {isLoading ? 'Saqlanmoqda...' : 'Tasdiqlash'}
                      </button>
                      <button
                        onClick={() => setRejectModal({ txId: tx.id, refCode: tx.reference_code })}
                        disabled={isLoading}
                        className="btn-secondary py-2 px-4 text-xs flex items-center gap-1.5 text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <XCircle className="w-4 h-4" />
                        Rad etish
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card w-full max-w-md p-6 space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2 text-red-700">
              <XCircle className="w-5 h-5" />
              To&apos;lovni Rad Etish
            </h3>
            <p className="text-sm opacity-70">
              Kod: <strong className="font-mono">{rejectModal.refCode}</strong>
            </p>
            <div>
              <label className="label">Rad etish sababi (ixtiyoriy)</label>
              <textarea
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="Masalan: To'lov qabul qilinmadi yoki noto'g'ri summa yuborildi..."
                className="input w-full text-sm min-h-[80px] resize-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleReject}
                disabled={loading === rejectModal.txId}
                className="btn-primary flex-1 bg-red-600 hover:bg-red-700 text-xs py-2.5"
              >
                {loading === rejectModal.txId ? 'Saqlanmoqda...' : 'Rad etishni tasdiqlash'}
              </button>
              <button
                onClick={() => { setRejectModal(null); setRejectReason('') }}
                className="btn-secondary flex-1 text-xs py-2.5"
              >
                Bekor qilish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
