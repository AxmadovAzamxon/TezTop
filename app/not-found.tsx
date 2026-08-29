import Link from 'next/link'
import { Search, Home } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="relative">
          <h1 className="text-9xl font-black text-gray-100 font-heading tracking-tighter">404</h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 bg-[var(--color-accent)] text-white rounded-full flex items-center justify-center shadow-xl shadow-blue-500/20">
              <Search className="w-8 h-8" />
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-bold font-heading">Sahifa topilmadi</h2>
          <p className="text-gray-500 text-sm">
            Kechirasiz, siz qidirayotgan sahifa o'chirilgan yoki manzili o'zgargan bo'lishi mumkin.
          </p>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center gap-3 justify-center">
          <Link 
            href="/home" 
            className="btn-primary w-full sm:w-auto px-8 flex items-center gap-2 justify-center"
          >
            <Home className="w-4 h-4" />
            Bosh sahifaga qaytish
          </Link>
          <Link 
            href="/search" 
            className="btn-secondary w-full sm:w-auto px-8 flex items-center gap-2 justify-center"
          >
            <Search className="w-4 h-4" />
            Qidiruv
          </Link>
        </div>
      </div>
    </div>
  )
}
