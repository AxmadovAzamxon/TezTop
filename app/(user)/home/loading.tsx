import { Sparkles, TrendingUp, Zap, Grid3X3 } from 'lucide-react'

export default function HomeLoading() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-12 md:pt-20 pb-12 animate-pulse">
      {/* Search Hero Box Skeleton */}
      <div className="mb-12 rounded-[24px] p-6 sm:p-10 relative overflow-hidden bg-white border border-[var(--color-border)] shadow-sm h-[320px]">
        <div className="relative z-10 max-w-2xl mx-auto text-center flex flex-col items-center">
          <div className="w-24 h-6 rounded-full bg-gray-200 mb-6" />
          <div className="w-3/4 h-10 rounded-xl bg-gray-200 mb-4" />
          <div className="w-1/2 h-5 rounded-xl bg-gray-200 mb-8" />
          <div className="w-full max-w-xl h-14 rounded-2xl bg-gray-200 mb-6" />
          <div className="flex gap-2">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="w-16 h-6 rounded-full bg-gray-200" />
            ))}
          </div>
        </div>
      </div>

      {/* Categories Grid Skeleton */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="w-40 h-8 rounded-xl bg-gray-200" />
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 sm:gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
            <div key={i} className="card flex flex-col items-center gap-2.5 p-4">
              <div className="w-12 h-12 rounded-2xl bg-gray-200" />
              <div className="w-16 h-3 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      </section>

      {/* Products Skeleton */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <div className="w-48 h-8 rounded-xl bg-gray-200" />
          <div className="w-16 h-4 rounded bg-gray-200" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card p-0 overflow-hidden">
              <div className="aspect-square bg-gray-200" />
              <div className="p-3.5 space-y-2">
                <div className="w-1/3 h-3 bg-gray-200 rounded" />
                <div className="w-full h-4 bg-gray-200 rounded" />
                <div className="w-1/2 h-5 bg-gray-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
