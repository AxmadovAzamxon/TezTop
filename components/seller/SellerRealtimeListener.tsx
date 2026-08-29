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

    return () => {
      supabase.removeChannel(storeChannel)
    }
  }, [supabase, router, storeId, userId])

  return null
}
