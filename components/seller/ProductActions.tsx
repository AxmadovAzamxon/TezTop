'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Edit, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'react-hot-toast'

export default function ProductActions({ productId }: { productId: string }) {
  const supabase = createClient()
  const router = useRouter()

  const handleDelete = async () => {
    if (!confirm("Bu mahsulotni o'chirishni xohlaysizmi?")) return
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: store } = await supabase.from('stores').select('id').eq('seller_id', user.id).maybeSingle()
    if (!store) return

    // Fetch images first to delete from storage
    const { data: images } = await supabase
      .from('product_images')
      .select('image_url')
      .eq('product_id', productId)

    if (images && images.length > 0) {
      const paths = images.map(img => {
        const url = img.image_url;
        if (url.includes('/public/products/')) {
          return url.split('/public/products/')[1];
        }
        if (!url.startsWith('http')) {
          return url;
        }
        return null;
      }).filter(Boolean) as string[];

      if (paths.length > 0) {
        await supabase.storage.from('products').remove(paths)
      }
    }

    const { error } = await supabase.from('products').delete().eq('id', productId).eq('store_id', store.id)
    if (error) {
      toast.error("O'chirishda xatolik yuz berdi: " + error.message)
    } else {
      toast.success("Mahsulot o'chirildi")
      router.refresh()
    }
  }

  return (
    <div className="flex items-center gap-1">
      <Link
        href={`/seller/products/${productId}/edit`}
        className="p-2 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors"
      >
        <Edit className="w-4 h-4" />
      </Link>
      <button
        onClick={handleDelete}
        className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  )
}
