'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'

interface SellerRealtimeListenerProps {
  userId: string
  storeId?: string
}

export default function SellerRealtimeListener({ userId, storeId }: SellerRealtimeListenerProps) {
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    // Listen to changes on the user's store
    const storeChannel = supabase
      .channel('store-updates')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'stores',
          filter: storeId ? `id=eq.${storeId}` : `seller_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.eventType === 'UPDATE') {
            const newStore = payload.new as any
            const oldStore = payload.old as any
            
            // If store just got verified
            if (newStore.is_verified && !oldStore.is_verified) {
              toast.success("Tabriklaymiz! Do'koningiz adminlar tomonidan tasdiqlandi. Endi yangi mahsulotlar qo'shishingiz mumkin!", {
                duration: 6000,
                icon: '🎉'
              })
              router.refresh()
            }
          } else if (payload.eventType === 'INSERT') {
            toast.success("Do'koningiz muvaffaqiyatli ro'yxatga olindi!")
            router.refresh()
          }
        }
      )
      .subscribe()

    // Listen to changes on the user's profile for real-time subscription updates
    const profileChannel = supabase
      .channel('profile-updates')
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
            (newProfile.seller_subscription_tier === 'pro' && oldProfile.seller_subscription_tier !== 'pro') ||
            (newProfile.user_subscription_tier === 'premium' && oldProfile.user_subscription_tier !== 'premium') ||
            (newProfile.seller_subscription_expires_at !== oldProfile.seller_subscription_expires_at)
          ) {
            toast.success("Hisobingiz muvaffaqiyatli yangilandi!", {
              duration: 5000,
              icon: '🚀'
            })
            router.refresh()
            // optionally hard reload to ensure layout completely resets: window.location.reload()
            // but router.refresh() should be enough if cache isn't broken
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(storeChannel)
      supabase.removeChannel(profileChannel)
    }
  }, [supabase, router, storeId, userId])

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
          .channel(`seller-support-notifications`)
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
