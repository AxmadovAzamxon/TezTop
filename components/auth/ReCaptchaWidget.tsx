'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

declare global {
  interface Window {
    grecaptcha?: {
      render: (container: string | HTMLElement, options: Record<string, unknown>) => number
      reset: (opt_widget_id?: number) => void
      getResponse: (opt_widget_id?: number) => string
      ready: (callback: () => void) => void
    }
    onGoogleReCaptchaLoad?: () => void
    onReCaptchaSuccessCallback?: (token: string) => void
    onReCaptchaExpiredCallback?: () => void
    onReCaptchaErrorCallback?: () => void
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

// Google reCAPTCHA v2 Site Key is a public client-side key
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
  const [rendered, setRendered] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const isDev = process.env.NODE_ENV === 'development'

  const activeSiteKey = siteKey || process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || DEFAULT_SITE_KEY

  const doRender = useCallback(() => {
    if (!containerRef.current || !window.grecaptcha || typeof window.grecaptcha.render !== 'function') {
      return
    }

    try {
      // If already rendered inside this container, don't re-render
      if (containerRef.current.hasChildNodes() && widgetIdRef.current !== null) {
        return
      }

      containerRef.current.innerHTML = ''

      const widgetId = window.grecaptcha.render(containerRef.current, {
        sitekey: activeSiteKey,
        theme,
        size,
        callback: (token: string) => {
          onVerify(token)
        },
        'expired-callback': () => {
          onExpire?.()
        },
        'error-callback': () => {
          setLoadError(true)
          onError?.()
        },
      })

      widgetIdRef.current = widgetId
      setRendered(true)
    } catch (e: any) {
      console.warn('reCAPTCHA render notice:', e?.message || e)
    }
  }, [activeSiteKey, onVerify, onExpire, onError, theme, size])

  useEffect(() => {
    if (typeof window === 'undefined') return

    // Define global callback before loading script
    window.onGoogleReCaptchaLoad = () => {
      if (window.grecaptcha?.ready) {
        window.grecaptcha.ready(doRender)
      } else {
        doRender()
      }
    }

    // Check if grecaptcha is already loaded
    if (typeof window.grecaptcha?.render === 'function') {
      if (window.grecaptcha.ready) {
        window.grecaptcha.ready(doRender)
      } else {
        doRender()
      }
      return
    }

    // Append script if not already in document
    let script = document.getElementById('google-recaptcha-v2-script') as HTMLScriptElement | null
    if (!script) {
      script = document.createElement('script')
      script.id = 'google-recaptcha-v2-script'
      script.src = 'https://www.google.com/recaptcha/api.js?onload=onGoogleReCaptchaLoad&render=explicit'
      script.async = true
      script.defer = true
      script.onerror = () => setLoadError(true)
      document.head.appendChild(script)
    } else {
      // Wait for grecaptcha if script tag is already present
      const interval = setInterval(() => {
        if (typeof window.grecaptcha?.render === 'function') {
          clearInterval(interval)
          if (window.grecaptcha.ready) {
            window.grecaptcha.ready(doRender)
          } else {
            doRender()
          }
        }
      }, 100)
      return () => clearInterval(interval)
    }
  }, [doRender])

  return (
    <div className="my-4 flex flex-col items-center justify-center min-h-[78px]">
      <div
        ref={containerRef}
        id="recaptcha-container"
        className="flex items-center justify-center min-w-[304px] min-h-[78px]"
      />

      {loadError && (
        <p className="text-xs text-red-500 mt-1 text-center">
          reCAPTCHA yuklanishida xatolik. Sahifani yangilang.
        </p>
      )}

      {/* Dev helper */}
      {isDev && (
        <button
          type="button"
          onClick={() => onVerify('dev_bypass_token_' + Date.now())}
          className="mt-2 text-[11px] text-gray-400 hover:text-gray-600 underline block"
        >
          [Dev: reCAPTCHA ni chetlab o&apos;tish]
        </button>
      )}
    </div>
  )
}
