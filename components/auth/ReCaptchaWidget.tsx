'use client'

import { useEffect, useState, useRef } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'

declare global {
  interface Window {
    grecaptcha?: {
      execute: (siteKey: string, options?: { action?: string }) => Promise<string>
      ready: (callback: () => void) => void
    }
  }
}

interface ReCaptchaWidgetProps {
  onVerify: (token: string) => void
  onExpire?: () => void
  onError?: () => void
  siteKey?: string
}

const DEFAULT_SITE_KEY = '6LdZRJYtAAAAAJqo35Y7qPDRJ9M9NZv8eGeZ_35f'

export default function ReCaptchaWidget({
  onVerify,
  siteKey,
}: ReCaptchaWidgetProps) {
  const [isVerified, setIsVerified] = useState(false)
  const [loading, setLoading] = useState(true)
  const isDev = process.env.NODE_ENV === 'development'
  const onVerifyRef = useRef(onVerify)
  onVerifyRef.current = onVerify

  const activeSiteKey = siteKey || process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || DEFAULT_SITE_KEY

  useEffect(() => {
    if (typeof window === 'undefined') return

    let cancelled = false

    function executeCaptcha() {
      if (!window.grecaptcha || typeof window.grecaptcha.execute !== 'function') return

      try {
        window.grecaptcha.ready(async () => {
          try {
            const token = await window.grecaptcha!.execute(activeSiteKey, { action: 'submit' })
            if (token && !cancelled) {
              setIsVerified(true)
              setLoading(false)
              onVerifyRef.current(token)
            }
          } catch (err) {
            console.warn('reCAPTCHA execution note:', err)
            if (!cancelled) setLoading(false)
          }
        })
      } catch {
        if (!cancelled) setLoading(false)
      }
    }

    // If grecaptcha already available
    if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
      executeCaptcha()
      return () => { cancelled = true }
    }

    // Load reCAPTCHA v3 script
    let script = document.getElementById('google-recaptcha-v3-script') as HTMLScriptElement | null
    if (!script) {
      script = document.createElement('script')
      script.id = 'google-recaptcha-v3-script'
      script.src = `https://www.google.com/recaptcha/api.js?render=${activeSiteKey}`
      script.async = true
      script.defer = true
      script.onload = () => {
        const checkInterval = setInterval(() => {
          if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
            clearInterval(checkInterval)
            executeCaptcha()
          }
        }, 200)
        // Safety: clear interval after 10s to prevent leak
        setTimeout(() => clearInterval(checkInterval), 10000)
      }
      document.head.appendChild(script)
    } else {
      const checkInterval = setInterval(() => {
        if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
          clearInterval(checkInterval)
          executeCaptcha()
        }
      }, 200)
      setTimeout(() => clearInterval(checkInterval), 10000)
    }

    return () => { cancelled = true }
  }, [activeSiteKey])

  // Re-execute token every 90 seconds (tokens expire at ~2min)
  useEffect(() => {
    if (!isVerified) return

    const interval = setInterval(() => {
      if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
        window.grecaptcha.ready(async () => {
          try {
            const token = await window.grecaptcha!.execute(activeSiteKey, { action: 'submit' })
            if (token) onVerifyRef.current(token)
          } catch {}
        })
      }
    }, 90000)

    return () => clearInterval(interval)
  }, [isVerified, activeSiteKey])

  return (
    <div className="my-2 flex flex-col items-center justify-center">
      {loading ? (
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-500 text-xs">
          <Loader2 className="w-4 h-4 animate-spin text-[var(--color-accent)]" />
          <span>reCAPTCHA xavfsizlik tekshiruvi...</span>
        </div>
      ) : (
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium shadow-sm animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Google reCAPTCHA v3 orqali himoyalangan</span>
        </div>
      )}

      {/* Dev bypass helper */}
      {isDev && (
        <button
          type="button"
          onClick={() => {
            setIsVerified(true)
            setLoading(false)
            onVerifyRef.current('dev_bypass_token_' + Date.now())
          }}
          className="mt-1 text-[11px] text-gray-400 hover:text-gray-600 underline block"
        >
          [Dev: reCAPTCHA ni chetlab o&apos;tish]
        </button>
      )}
    </div>
  )
}
