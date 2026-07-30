import { Search as SearchIcon } from 'lucide-react'

export default function SearchLoading() {
  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 md:pt-8 animate-pulse">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-gray-200" />
          <div className="w-48 h-8 bg-gray-200 rounded" />
        </h1>
        
        {/* Search Input Skeleton */}
        <div className="w-full h-14 rounded-2xl bg-gray-200 mb-6" />

        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          {/* Categories Skeleton */}
          <div className="flex gap-2 overflow-x-auto w-full sm:w-2/3 pb-2">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="min-w-[100px] h-10 rounded-xl bg-gray-200 shrink-0" />
            ))}
          </div>

          {/* Sort Skeleton */}
          <div className="w-full sm:w-48 h-10 rounded-xl bg-gray-200 shrink-0" />
        </div>
      </div>

      {/* Results Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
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
    </div>
  )
}
