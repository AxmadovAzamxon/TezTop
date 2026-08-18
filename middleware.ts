import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

const rateLimitMap = new Map<string, { count: number, timestamp: number }>()

export async function middleware(request: NextRequest) {
  // Basic rate limiting for sensitive routes
  const path = request.nextUrl.pathname
  if (path.startsWith('/api/') || path.startsWith('/login') || path.startsWith('/signup')) {
    const ip = request.headers.get('x-forwarded-for') || 'unknown'
    const now = Date.now()
    const windowMs = 60000 // 1 minute
    const limit = path.startsWith('/api/ai') ? 10 : 30 // AI gets 10/min, Auth gets 30/min
    
    const record = rateLimitMap.get(ip)
    if (record) {
      if (now - record.timestamp > windowMs) {
        rateLimitMap.set(ip, { count: 1, timestamp: now })
      } else {
        record.count++
        if (record.count > limit) {
          return new NextResponse('Too Many Requests. Iltimos, birozdan so\'ng qayta urinib ko\'ring.', { status: 429 })
        }
      }
    } else {
      rateLimitMap.set(ip, { count: 1, timestamp: now })
    }

    // Security Audit Fix: Clear stale entries to prevent memory leaks in Edge
    if (rateLimitMap.size > 1000) {
      for (const [key, val] of rateLimitMap.entries()) {
        if (now - val.timestamp > windowMs) {
          rateLimitMap.delete(key)
        }
      }
    }
  }

  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public assets
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4)$).*)',
  ],
}
