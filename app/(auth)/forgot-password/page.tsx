'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Sparkles, Mail, ArrowRight, ArrowLeft } from 'lucide-react'
import { resetPassword } from '../actions'
import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

function ForgotPasswordContent() {
  const [loading, setLoading] = useState(false)
  const searchParams = useSearchParams()
  const error = searchParams.get('error')
  const message = searchParams.get('message')

  return (
    <div className="card p-8">
      <h1
        className="text-2xl font-bold text-center mb-2"
        style={{ fontFamily: 'var(--font-heading)' }}
      >
        Parolni tiklash
      </h1>
      <p className="text-center text-sm opacity-60 mb-8">
        Emailingizni kiriting, parolni tiklash ssilkasi yuboriladi
      </p>

      {error && (
        <div className="mb-6 p-3 rounded-xl text-sm text-red-700 bg-red-50 border border-red-200 text-center font-medium">
          {decodeURIComponent(error)}
        </div>
      )}

      {message && (
        <div className="mb-6 p-3 rounded-xl text-sm text-green-700 bg-green-50 border border-green-200 text-center font-medium">
          {decodeURIComponent(message)}
        </div>
      )}

      <form
        action={(formData) => {
          setLoading(true)
          resetPassword(formData)
        }}
        className="space-y-5"
      >
        <div>
          <label htmlFor="email" className="label">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40" />
            <input
              id="email"
              name="email"
              type="email"
              required
              className="input pl-10"
              placeholder="email@example.com"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full justify-center"
        >
          {loading ? 'Yuborilmoqda...' : 'Yuborish'}
          {!loading && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>

      <Link href="/login" className="flex items-center justify-center gap-2 mt-6 text-sm font-semibold text-gray-500 hover:text-black transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Orqaga qaytish
      </Link>
    </div>
  )
}

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0 animate-gradient"
          style={{
            background: 'linear-gradient(135deg, #F8F8F6 0%, #EDE7FE 30%, #F8F8F6 60%, #E0D4FC 100%)',
          }}
        />
        <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-purple-200/30 blur-3xl animate-float" />
        <div className="absolute bottom-10 right-10 w-48 h-48 rounded-full bg-fuchsia-300/20 blur-3xl animate-float" style={{ animationDelay: '3s' }} />
      </div>

      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 justify-center mb-8">
          <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)] flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="font-heading text-2xl tracking-tight" style={{ fontFamily: 'var(--font-heading)' }}>
            TEZTOP
          </span>
        </Link>

        <Suspense fallback={<div className="card p-8 text-center opacity-60">Yuklanmoqda...</div>}>
          <ForgotPasswordContent />
        </Suspense>
      </motion.div>
    </div>
  )
}
