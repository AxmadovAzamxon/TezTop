'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { ShieldCheck, CheckCircle2 } from 'lucide-react'

declare global {
  interface Window {
    grecaptcha?: {
      render: (container: string | HTMLElement, options: Record<string, unknown>) => number
      reset: (opt_widget_id?: number) => void
      getResponse: (opt_widget_id?: number) => string
      execute: (siteKeyOrId?: string | number, options?: { action?: string }) => Promise<string>
      ready: (callback: () => void) => void
    }
    onGoogleReCaptchaLoad?: () => void
  }
}

interface ReCaptchaWidgetProps {
  onVerify: (token: string) => void
  onExpire?: () => void
  onError?: () => void
  siteKey?: string
  theme?: 'light' | 'dark'
  size?: 'normal' | 'compact'
}

const DEFAULT_SITE_KEY = '6LdZRJYtAAAAAJqo35Y7qPDRJ9M9NZv8eGeZ_35f'

export default function ReCaptchaWidget({
  onVerify,
  onExpire,
  onError,
  siteKey,
  theme = 'light',
  size = 'normal',
}: ReCaptchaWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetIdRef = useRef<number | null>(null)
  const [isV3AutoVerified, setIsV3AutoVerified] = useState(false)
  const [hasError, setHasError] = useState(false)
  const isDev = process.env.NODE_ENV === 'development'

  const activeSiteKey = siteKey || process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || DEFAULT_SITE_KEY

  const executeV3 = useCallback(() => {
    if (!window.grecaptcha || typeof window.grecaptcha.execute !== 'function') return

    try {
      window.grecaptcha.ready(async () => {
        try {
          const token = await window.grecaptcha!.execute(activeSiteKey, { action: 'auth' })
          if (token) {
            setIsV3AutoVerified(true)
            onVerify(token)
          }
        } catch (err) {
          console.warn('reCAPTCHA v3 execute notice:', err)
        }
      })
    } catch {
      // ignore
    }
  }, [activeSiteKey, onVerify])

  const renderV2 = useCallback(() => {
    if (!containerRef.current || !window.grecaptcha || typeof window.grecaptcha.render !== 'function') {
      return
    }

    try {
      if (containerRef.current.hasChildNodes() && widgetIdRef.current !== null) {
        return
      }

      containerRef.current.innerHTML = ''

      const widgetId = window.grecaptcha.render(containerRef.current, {
        sitekey: activeSiteKey,
        theme,
        size,
        callback: (token: string) => {
          setHasError(false)
          onVerify(token)
        },
        'expired-callback': () => {
          onExpire?.()
        },
        'error-callback': () => {
          // If v2 checkbox failed (e.g. key is v3), attempt v3 automatic background execution
          executeV3()
        },
      })

      widgetIdRef.current = widgetId
    } catch {
      // Try v3 fallback if v2 rendering threw invalid key type
      executeV3()
    }
  }, [activeSiteKey, onVerify, onExpire, executeV3, theme, size])

  useEffect(() => {
    if (typeof window === 'undefined') return

    window.onGoogleReCaptchaLoad = () => {
      if (window.grecaptcha?.ready) {
        window.grecaptcha.ready(() => {
          renderV2()
          executeV3()
        })
      } else {
        renderV2()
        executeV3()
      }
    }

    if (typeof window.grecaptcha?.render === 'function') {
      if (window.grecaptcha.ready) {
        window.grecaptcha.ready(() => {
          renderV2()
          executeV3()
        })
      } else {
        renderV2()
        executeV3()
      }
      return
    }

    let script = document.getElementById('google-recaptcha-v2-script') as HTMLScriptElement | null
    if (!script) {
      script = document.createElement('script')
      script.id = 'google-recaptcha-v2-script'
      script.src = `https://www.google.com/recaptcha/api.js?render=${activeSiteKey}&onload=onGoogleReCaptchaLoad`
      script.async = true
      script.defer = true
      document.head.appendChild(script)
    } else {
      const interval = setInterval(() => {
        if (typeof window.grecaptcha?.render === 'function' || typeof window.grecaptcha?.execute === 'function') {
          clearInterval(interval)
          if (window.grecaptcha.ready) {
            window.grecaptcha.ready(() => {
              renderV2()
              executeV3()
            })
          } else {
            renderV2()
            executeV3()
          }
        }
      }, 100)
      return () => clearInterval(interval)
    }
  }, [renderV2, executeV3, activeSiteKey])

  return (
    <div className="my-3 flex flex-col items-center justify-center">
      {/* V2 Checkbox Container */}
      <div
        ref={containerRef}
        id="recaptcha-container"
        className="flex items-center justify-center min-h-[78px]"
      />

      {/* If reCAPTCHA v3 verified in background */}
      {isV3AutoVerified && (
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>reCAPTCHA orqali muvaffaqiyatli tekshirildi</span>
        </div>
      )}

      {/* Dev fallback bypass */}
      {isDev && (
        <button
          type="button"
          onClick={() => onVerify('dev_bypass_token_' + Date.now())}
          className="mt-1 text-[11px] text-gray-400 hover:text-gray-600 underline block"
        >
          [Dev: reCAPTCHA ni chetlab o&apos;tish]
        </button>
      )}
    </div>
  )
}
