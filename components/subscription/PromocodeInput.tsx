'use client'

import { useState } from 'react'
import { applyPromocode } from '@/app/actions/subscription'
import { Ticket, Send } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useRouter } from 'next/navigation'

export default function PromocodeInput({ role }: { role: 'user' | 'seller' }) {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return

    setLoading(true)
    const result = await applyPromocode(code, role)
    setLoading(false)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success(result.message || "Promokod muvaffaqiyatli qo'llanildi!")
      setCode('')
      router.refresh()
    }
  }

  return (
    <div id="promocode" className="card mt-12 p-6 max-w-xl mx-auto border-dashed border-2 bg-white shadow-sm" style={{ borderColor: 'rgba(115, 66, 226, 0.4)' }}>
      <h3 className="text-lg font-bold mb-2 flex items-center gap-2 font-heading">
        <Ticket className="w-5 h-5 text-[var(--color-accent)]" />
        Promokod mavjudmi?
      </h3>
      <p className="text-xs opacity-70 mb-4 leading-relaxed">
        Agar sizda maxsus promokod bo'lsa, uni kiritish orqali Pro ta'rifini bepul faollashtirishingiz mumkin. Muddat real vaqtda profilingizga qo'shiladi.
      </p>

      <form onSubmit={handleApply} className="flex gap-2">
        <input 
          type="text" 
          placeholder="PROMO-KOD-2026" 
          className="input flex-1 uppercase font-mono font-bold tracking-wider text-sm"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !code.trim()} className="btn-primary whitespace-nowrap px-6 font-bold shadow-md">
          {loading ? "Tekshirilmoqda..." : (
            <>
              <Send className="w-4 h-4" /> Faollashtirish
            </>
          )}
        </button>
      </form>
    </div>
  )
}
