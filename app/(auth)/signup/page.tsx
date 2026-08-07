'use client'

import { useState, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { Sparkles, Mail, Lock, ArrowRight, Eye, EyeOff, User, Store } from 'lucide-react'
import { signup, signInWithGoogle } from '../actions'

import { useEffect } from 'react'
import { verifySignupOtp, resendSignupOtp } from '../actions'

function SignupContent() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error')
  const message = searchParams.get('message')
  const defaultRole = searchParams.get('role') || 'user'
  const isVerify = searchParams.get('verify') === 'true'
  const email = searchParams.get('email') || ''

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState(defaultRole)
  const [timer, setTimer] = useState(120)
  const [agreed, setAgreed] = useState(false)

  useEffect(() => {
    if (isVerify && timer > 0) {
      const int = setInterval(() => setTimer(t => t - 1), 1000)
      return () => clearInterval(int)
    }
  }, [isVerify, timer])

  if (isVerify) {
    return (
      <div className="card p-8">
        <h1 className="text-2xl font-bold text-center mb-2" style={{ fontFamily: 'var(--font-heading)' }}>
          Kodni tasdiqlash
        </h1>
        <p className="text-center text-sm opacity-60 mb-6">
          <span className="font-semibold text-black">{email}</span> manziliga 6 xonali tasdiqlash kodi yuborildi.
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

        <form action={(formData) => { setLoading(true); verifySignupOtp(formData) }} className="space-y-5">
          <input type="hidden" name="email" value={email} />
          <input type="hidden" name="role" value={role} />
          
          <div>
            <label htmlFor="code" className="label text-center">6 xonali kod</label>
            <input
              id="code"
              name="code"
              type="text"
              required
              maxLength={6}
              className="input text-center text-2xl tracking-[0.5em] font-bold py-4"
              placeholder="••••••"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
            {loading ? "Tasdiqlanmoqda..." : "Tasdiqlash"}
          </button>
        </form>

        <form action={(formData) => { setTimer(120); resendSignupOtp(formData) }} className="mt-6 text-center">
          <input type="hidden" name="email" value={email} />
          <input type="hidden" name="role" value={role} />
          <button 
            type="submit" 
            disabled={timer > 0} 
            className={`text-sm font-semibold transition-colors ${timer > 0 ? 'opacity-40 cursor-not-allowed' : 'text-[var(--color-accent)] hover:underline'}`}
          >
            {timer > 0 ? `Kodni qayta yuborish (${Math.floor(timer / 60)}:${(timer % 60).toString().padStart(2, '0')})` : "Kodni qayta yuborish"}
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="card p-8">
      <h1
        className="text-2xl font-bold text-center mb-2"
        style={{ fontFamily: 'var(--font-heading)' }}
      >
        Hisob Yarating
      </h1>
      <p className="text-center text-sm opacity-60 mb-6">
        TEZTOP ga qo&apos;shiling
      </p>

      {error && (
        <div className="mb-6 p-3 rounded-xl text-sm text-red-700 bg-red-50 border border-red-200">
          {decodeURIComponent(error)}
        </div>
      )}

      {/* Role selector */}
      <div className="flex gap-3 mb-6">
        <button
          type="button"
          onClick={() => setRole('user')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-all text-sm font-medium ${
            role === 'user'
              ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/5'
              : 'border-[var(--color-border)] hover:border-[var(--color-accent)]/30'
          }`}
        >
          <User className="w-4 h-4" />
          Xaridor
        </button>
        <button
          type="button"
          onClick={() => setRole('seller')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border-2 transition-all text-sm font-medium ${
            role === 'seller'
              ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/5'
              : 'border-[var(--color-border)] hover:border-[var(--color-accent)]/30'
          }`}
        >
          <Store className="w-4 h-4" />
          Sotuvchi
        </button>
      </div>

      <form
        action={async (formData) => {
          setLoading(true)
          await signup(formData)
          setLoading(false)
        }}
        className="space-y-5"
      >
        <input type="hidden" name="role" value={role} />

        <div>
          <label htmlFor="full_name" className="label">To&apos;liq ism</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40" />
            <input
              id="full_name"
              name="full_name"
              type="text"
              required
              className="input pl-10"
              placeholder="Ismingiz"
            />
          </div>
        </div>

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

        <div>
          <label htmlFor="password" className="label">Parol</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40" />
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              className="input pl-10 pr-10"
              placeholder="Kamida 6 ta belgi"
              minLength={6}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 opacity-40 hover:opacity-70 transition-opacity"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-start gap-3 cursor-pointer">
          <input 
            type="checkbox" 
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            required 
            className="mt-1 flex-shrink-0 w-4 h-4 rounded border-gray-300 text-[var(--color-accent)] focus:ring-[var(--color-accent)]" 
          />
          <span className="text-sm opacity-80 leading-snug">
            Ro'yxatdan o'tish orqali siz TEZTOP platformasining{' '}
            <Link href="/terms" target="_blank" className="font-semibold text-[var(--color-accent)] hover:underline">
              Foydalanish shartlari
            </Link>{' '}
            va{' '}
            <Link href="/privacy" target="_blank" className="font-semibold text-[var(--color-accent)] hover:underline">
              Maxfiylik siyosati
            </Link>
            ga rozi ekanligingizni tasdiqlaysiz.
          </span>
        </label>

        <button
          type="submit"
          disabled={loading || !agreed}
          className="btn-primary w-full justify-center"
        >
          {loading ? "Ro'yxatdan o'tilmoqda..." : "Ro'yxatdan o'tish"}
          {!loading && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3 my-6">
        <div className="flex-1 h-px bg-black/10" />
        <span className="text-xs opacity-40">yoki</span>
        <div className="flex-1 h-px bg-black/10" />
      </div>

      {/* Google OAuth */}
      <form action={signInWithGoogle}>
        <button type="submit" disabled={!agreed} className="btn-secondary w-full justify-center">
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          Google bilan ro&apos;yxatdan o&apos;tish
        </button>
      </form>

      <p className="text-center text-sm mt-6 opacity-60">
        Hisobingiz bormi?{' '}
        <Link href="/login" className="font-semibold opacity-100" style={{ color: 'var(--color-accent)' }}>
          Kirish
        </Link>
      </p>
    </div>
  )
}

export default function SignupPage() {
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
          <img src="/logo.png" alt="TezTop Logo" className="w-10 h-10 object-contain drop-shadow-sm hover:scale-105 transition-transform" />
          <span className="font-heading text-2xl tracking-tight" style={{ fontFamily: 'var(--font-heading)' }}>
            TEZTOP
          </span>
        </Link>

        <Suspense fallback={<div className="card p-8 text-center opacity-60">Yuklanmoqda...</div>}>
          <SignupContent />
        </Suspense>
      </motion.div>
    </div>
  )
}
