export function SkeletonCard() {
  return (
    <div className="bg-white/10 border border-white/10 rounded-2xl p-4 animate-pulse">
      <div className="aspect-[4/5] bg-white/10 rounded-xl mb-4" />
      <div className="h-4 bg-white/10 rounded mb-2 w-3/4" />
      <div className="h-3 bg-white/10 rounded mb-3 w-1/2" />
      <div className="h-6 bg-white/10 rounded w-1/3" />
    </div>
  )
}

export function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="p-3"><div className="h-4 bg-white/10 rounded w-12" /></td>
      <td className="p-3"><div className="h-4 bg-white/10 rounded w-32" /></td>
      <td className="p-3"><div className="h-4 bg-white/10 rounded w-24" /></td>
      <td className="p-3"><div className="h-4 bg-white/10 rounded w-16" /></td>
      <td className="p-3"><div className="h-4 bg-white/10 rounded w-20" /></td>
    </tr>
  )
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2 animate-pulse">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 bg-white/10 rounded"
          style={{ width: `${70 + Math.random() * 30}%` }}
        />
      ))}
    </div>
  )
}
