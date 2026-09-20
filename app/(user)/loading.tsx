export default function Loading() {
  return (
    <div className="w-full h-full min-h-[60vh] flex flex-col items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        {/* Spinner */}
        <div className="w-10 h-10 border-[3px] border-[var(--color-accent)] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-semibold text-gray-500 animate-pulse">Yuklanmoqda...</p>
      </div>
    </div>
  )
}
