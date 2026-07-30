export default function ProductLoading() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-4 md:pt-8 pb-10 animate-pulse">
      {/* Back Button Skeleton */}
      <div className="w-20 h-5 bg-gray-200 rounded mb-4" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Image Gallery Skeleton */}
        <div>
          <div className="aspect-square rounded-2xl bg-gray-200 mb-3" />
          <div className="flex gap-2 overflow-x-auto">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="w-16 h-16 rounded-xl bg-gray-200 shrink-0" />
            ))}
          </div>
        </div>

        {/* Product Info Skeleton */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="w-32 h-6 bg-gray-200 rounded-full" />
            <div className="w-full h-8 bg-gray-200 rounded" />
            <div className="w-3/4 h-8 bg-gray-200 rounded" />
          </div>

          <div className="flex items-center gap-4">
            <div className="w-1/3 h-10 bg-gray-200 rounded" />
            <div className="w-20 h-6 bg-gray-200 rounded" />
          </div>

          <div className="w-full h-px bg-gray-200" />

          {/* Action Buttons Skeleton */}
          <div className="space-y-3">
            <div className="w-full h-12 bg-gray-200 rounded-xl" />
            <div className="w-full h-12 bg-gray-200 rounded-xl" />
          </div>

          {/* Description Skeleton */}
          <div className="space-y-2">
            <div className="w-24 h-6 bg-gray-200 rounded" />
            <div className="w-full h-4 bg-gray-200 rounded" />
            <div className="w-full h-4 bg-gray-200 rounded" />
            <div className="w-3/4 h-4 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    </div>
  )
}
