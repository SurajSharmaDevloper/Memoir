export function Skeleton({ className = 'h-24 w-full' }) {
  return <div className={`memoir-skeleton ${className}`} aria-hidden="true" />
}

export function SkeletonGrid({ count = 4, cols = 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4', itemClass = 'h-28' }) {
  return (
    <div className={`grid ${cols} gap-4`}>
      {Array.from({ length: count }).map((_, idx) => (
        <Skeleton key={idx} className={itemClass} />
      ))}
    </div>
  )
}
