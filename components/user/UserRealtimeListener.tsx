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

  // Support Chat Notifications
  useEffect(() => {
    let chatChannel: any

    const setupChatListener = async () => {
      const { data: chat } = await supabase
        .from('support_chats')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle()

      if (chat) {
        chatChannel = supabase
          .channel(`user-support-notifications`)
          .on(
            'postgres_changes',
            {
              event: 'INSERT',
              schema: 'public',
              table: 'support_messages',
              filter: `chat_id=eq.${chat.id}`,
            },
            (payload) => {
              const msg = payload.new as any
              if (msg.is_admin) {
                toast("Admindan yangi xabar keldi", { icon: '💬', duration: 4000 })
              }
            }
          )
          .subscribe()
      }
    }

    setupChatListener()

    return () => {
      if (chatChannel) supabase.removeChannel(chatChannel)
    }
  }, [supabase, userId])

  return null
}
