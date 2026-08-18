'use client'

import { useState } from 'react'
import { createPromocode } from '@/app/actions/admin'
import { Ticket, Send, ShieldCheck } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useRouter } from 'next/navigation'

export default function PromocodesAdminPage() {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const generateRandomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = 'TEZTOP-'
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return code
  }

  const [code, setCode] = useState(generateRandomCode())

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const result = await createPromocode(formData)

    setLoading(false)

    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success("Promokod muvaffaqiyatli yaratildi!")
      setCode(generateRandomCode())
      router.refresh()
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <ShieldCheck className="w-16 h-16 mx-auto mb-4 text-[var(--color-accent)]" />
        <h1 className="text-3xl font-bold mb-2">Admin: Promokodlar</h1>
        <p className="opacity-70">Foydalanuvchilar va sotuvchilar uchun Pro tariflarni ulash promokodlarini yarating</p>
      </div>

      <div className="card p-6 border-2" style={{ borderColor: 'rgba(115, 66, 226, 0.2)' }}>
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <Ticket className="w-5 h-5 text-[var(--color-accent)]" />
          Yangi Promokod Yaratish
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label">Promokod (Avtomatik yoki o'zingiz yozing)</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                name="code" 
                value={code} 
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="input font-mono text-lg flex-1" 
                required 
              />
              <button 
                type="button" 
                onClick={() => setCode(generateRandomCode())}
                className="btn-secondary"
              >
                Yangilash
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Kim uchun?</label>
              <select name="target_type" className="input" required defaultValue="user">
                <option value="user">Oddiy Xaridorlar uchun (User)</option>
                <option value="seller">Sotuvchilar uchun (Seller)</option>
              </select>
            </div>

            <div>
              <label className="label">Amal qilish muddati (Necha oy Pro beradi?)</label>
              <input type="number" name="duration_months" className="input" min="1" max="12" defaultValue="1" required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Aktivatsiya limiti (Necha kishi ishlata oladi?)</label>
              <input type="number" name="max_uses" className="input" min="1" defaultValue="1" required />
            </div>

            <div>
              <label className="label">Qachongacha amal qiladi? (Yaroqlilik muddati)</label>
              <input 
                type="datetime-local" 
                name="expires_at" 
                className="input" 
                required 
                defaultValue={new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().slice(0, 16)}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full justify-center mt-6">
            <Send className="w-4 h-4" />
            {loading ? "Yaratilmoqda..." : "Promokodni Yaratish"}
          </button>
        </form>
      </div>
    </div>
  )
}
