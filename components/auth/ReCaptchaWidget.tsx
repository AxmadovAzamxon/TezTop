'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

declare global {
  interface Window {
    grecaptcha?: {
      render: (container: string | HTMLElement, options: Record<string, unknown>) => number
      reset: (opt_widget_id?: number) => void
      getResponse: (opt_widget_id?: number) => string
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
  const [isLoaded, setIsLoaded] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const isDev = process.env.NODE_ENV === 'development'

  const activeSiteKey =
    siteKey ||
    process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ||
    '6LcLPIYtAAAAANmo6uxjWvhTMvX-XnctA5YevHem'

  const renderCaptcha = useCallback(() => {
    if (!containerRef.current || !window.grecaptcha || !window.grecaptcha.render) return

    try {
      if (widgetIdRef.current !== null) {
        try {
          window.grecaptcha.reset(widgetIdRef.current)
        } catch {
          // ignore
        }
      }

      // Clear container child nodes if any
      if (containerRef.current) {
        containerRef.current.innerHTML = ''
      }

      const id = window.grecaptcha.render(containerRef.current, {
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
      widgetIdRef.current = id
      setIsLoaded(true)
    } catch (e) {
      console.warn('reCAPTCHA render error:', e)
      setLoadError(true)
    }
  }, [activeSiteKey, onVerify, onExpire, onError, theme, size])

  useEffect(() => {
    if (typeof window === 'undefined') return

    if (typeof window.grecaptcha?.render === 'function') {
      renderCaptcha()
      return
    }

    window.onGoogleReCaptchaLoad = () => {
      renderCaptcha()
    }

    // Check if script already appended
    const existingScript = document.getElementById('google-recaptcha-script')
    if (!existingScript) {
      const script = document.createElement('script')
      script.id = 'google-recaptcha-script'
      script.src = 'https://www.google.com/recaptcha/api.js?onload=onGoogleReCaptchaLoad&render=explicit'
      script.async = true
      script.defer = true
      script.onerror = () => {
        setLoadError(true)
      }
      document.head.appendChild(script)
    } else {
      // Script tag exists, wait for grecaptcha
      const checkInterval = setInterval(() => {
        if (typeof window.grecaptcha?.render === 'function') {
          clearInterval(checkInterval)
          renderCaptcha()
        }
      }, 100)
      return () => clearInterval(checkInterval)
    }
  }, [renderCaptcha])

  return (
    <div className="my-3 flex flex-col items-center justify-center">
      <div ref={containerRef} className="min-h-[78px] flex items-center justify-center" />
      
      {/* Dev fallback in case localhost is not whitelisted in Google console */}
      {isDev && (
        <div className="mt-2 text-center">
          <button
            type="button"
            onClick={() => onVerify('dev_bypass_token_' + Date.now())}
            className="text-[11px] text-gray-400 hover:text-gray-600 underline"
          >
            [Dev: reCAPTCHA ni chetlab o&apos;tish]
          </button>
        </div>
      )}
    </div>
  )
}
