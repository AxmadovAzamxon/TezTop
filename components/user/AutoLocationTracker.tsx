'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function AutoLocationTracker() {
  useEffect(() => {
    const supabase = createClient()

    const updateLocation = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const saveToProfile = async (lat: number, lon: number) => {
          await supabase
            .from('profiles')
            .update({ latitude: lat, longitude: lon })
            .eq('id', user.id)
        }

        const fallbackToIP = () => {
          fetch('https://ipapi.co/json/')
            .then(res => res.json())
            .then(data => {
              if (data && data.latitude && data.longitude) {
                saveToProfile(data.latitude, data.longitude)
              }
            })
            .catch(() => {
              // Ignore fallback errors quietly
            })
        }

        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              saveToProfile(position.coords.latitude, position.coords.longitude)
            },
            () => {
              // Geolocation denied or unavailable, fallback to IP location
              fallbackToIP()
            },
            { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
          )
        } else {
          fallbackToIP()
        }
      } catch (e) {
        // Quiet catch to avoid breaking UI
      }
    }

    // 1. Run location detection immediately on page enter
    updateLocation()

    // 2. Run location detection automatically every 1 minute (60,000 ms)
    const intervalId = setInterval(updateLocation, 60000)

    return () => clearInterval(intervalId)
  }, [])

  return null
}
