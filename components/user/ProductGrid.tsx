'use client'

import Link from 'next/link'
import type { Product } from '@/types/database'
import { useLanguage } from '@/lib/i18n/LanguageContext'

/* eslint-disable @typescript-eslint/no-explicit-any */

interface ProductGridProps {
  products: any[]
  userId?: string
}

export default function ProductGrid({ products, userId }: ProductGridProps) {
  const { t } = useLanguage()

  const formatPrice = (price: number) => new Intl.NumberFormat('uz-UZ').format(price) + " so'm"

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-10">
      {products.map((product) => {
        const primaryImage = product.images?.find((i: any) => i.is_primary)?.image_url || product.images?.[0]?.image_url

        return (
          <Link key={product.id} href={`/products/${product.id}`} className="card p-0 overflow-hidden group">
            <div className="aspect-square bg-gray-100 relative overflow-hidden">
              {primaryImage ? (
                <img src={primaryImage} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl opacity-20">📦</div>
              )}
              {product.discount_percent > 0 && (
                <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-lg">
                  -{product.discount_percent}%
                </span>
              )}
            </div>
            <div className="p-3">
              <p className="text-xs opacity-50 mb-1">{product.store?.name}</p>
              <h3 className="text-sm font-semibold leading-tight mb-2 line-clamp-2">{product.name}</h3>
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm">{formatPrice(product.price)}</span>
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
