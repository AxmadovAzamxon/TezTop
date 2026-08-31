'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'

interface UserRealtimeListenerProps {
  userId: string
}

export default function UserRealtimeListener({ userId }: UserRealtimeListenerProps) {
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    // Listen to changes on the user's profile for real-time subscription updates
    const profileChannel = supabase
      .channel('user-profile-updates')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${userId}`,
        },
        (payload) => {
          const newProfile = payload.new as any
          const oldProfile = payload.old as any
          
          if (
            (newProfile.user_subscription_tier === 'premium' && oldProfile.user_subscription_tier !== 'premium') ||
            (newProfile.user_subscription_expires_at !== oldProfile.user_subscription_expires_at)
          ) {
            toast.success("Hisobingiz muvaffaqiyatli yangilandi!", {
              duration: 5000,
              icon: '🚀'
            })
            router.refresh()
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(profileChannel)
    }
  }, [supabase, router, userId])

  return null
}
