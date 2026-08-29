'use client'

import { useEffect } from 'react'
import { AlertTriangle, Home, RefreshCcw } from 'lucide-react'
import Link from 'next/link'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Kutilmagan xatolik yuz berdi:', error)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--color-bg)' }}>
      <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-xl border border-gray-100">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-10 h-10" />
        </div>
        
        <h1 className="text-2xl font-bold mb-3 text-gray-900 font-heading">
          Voy, nimadir xato ketdi!
        </h1>
        
        <p className="text-gray-500 mb-8 leading-relaxed">
          Kechirasiz, sahifani yuklashda kutilmagan texnik xatolik yuz berdi. Dasturchilarimiz bu haqida xabardor qilindi.
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => reset()}
            className="flex items-center justify-center gap-2 w-full py-3.5 bg-[var(--color-accent)] text-white rounded-xl font-bold hover:opacity-90 transition-opacity"
          >
            <RefreshCcw className="w-5 h-5" />
            Qayta urinib ko'rish
          </button>
          
          <Link 
            href="/home"
            className="flex items-center justify-center gap-2 w-full py-3.5 bg-gray-50 text-gray-700 rounded-xl font-bold hover:bg-gray-100 transition-colors"
          >
            <Home className="w-5 h-5" />
            Bosh sahifaga qaytish
          </Link>
        </div>

        {process.env.NODE_ENV === 'development' && (
          <div className="mt-8 p-4 bg-gray-50 rounded-xl text-left overflow-auto text-xs font-mono text-red-600">
            <p className="font-bold mb-1">Error details (Dev only):</p>
            {error.message}
          </div>
        )}
      </div>
    </div>
  )
}
