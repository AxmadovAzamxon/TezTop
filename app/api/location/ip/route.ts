import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  // 1. Try Vercel automatic geo headers (instant, 0ms, 100% reliable in production)
  const vercelLat = req.headers.get('x-vercel-ip-latitude')
  const vercelLon = req.headers.get('x-vercel-ip-longitude')
  const vercelCity = req.headers.get('x-vercel-ip-city')

  if (vercelLat && vercelLon) {
    return NextResponse.json({
      latitude: parseFloat(vercelLat),
      longitude: parseFloat(vercelLon),
      city: vercelCity ? decodeURIComponent(vercelCity) : 'Toshkent',
      source: 'vercel'
    })
  }

  // 2. Fallback to server-side IP lookup (bypasses browser CORS & CSP)
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || ''
    const ipRes = await fetch(`https://ipwho.is/${ip}`, { next: { revalidate: 3600 } })
    const ipData = await ipRes.json()
    if (ipData && ipData.success && ipData.latitude && ipData.longitude) {
      return NextResponse.json({
        latitude: ipData.latitude,
        longitude: ipData.longitude,
        city: ipData.city || 'Toshkent',
        source: 'ipwhois'
      })
    }
  } catch (e) {
    // continue to next fallback
  }

  try {
    const res = await fetch('https://ipapi.co/json/', { next: { revalidate: 3600 } })
    const data = await res.json()
    if (data && data.latitude && data.longitude) {
      return NextResponse.json({
        latitude: data.latitude,
        longitude: data.longitude,
        city: data.city || 'Toshkent',
        source: 'ipapi'
      })
    }
  } catch (e) {
    // continue
  }

  // 3. Default fallback (Tashkent, Uzbekistan center)
  return NextResponse.json({
    latitude: 41.2995,
    longitude: 69.2401,
    city: 'Toshkent',
    source: 'default'
  })
}
