import { cn } from "@/lib/utils"

interface SkeletonProps {
  className?: string
  variant?: "text" | "rect" | "circle"
  width?: string | number
  height?: string | number
  lines?: number
}

export function Skeleton({ className, variant = "rect", lines = 1, ...props }: SkeletonProps) {
  const base = "animate-pulse bg-gray-200 rounded"
  if (variant === "circle") return <div className={cn(base, "rounded-full", className)} {...props} />
  if (variant === "text") {
    return (
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(base, "h-4 rounded", i === lines - 1 && lines > 1 ? "w-3/4" : "w-full", className)}
          />
        ))}
      </div>
    )
  }
  return <div className={cn(base, className)} {...props} />
}

export function CardSkeleton() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-8" variant="circle" />
      </div>
      <Skeleton className="h-8 w-24" />
      <Skeleton className="h-3 w-48" />
    </div>
  )
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <div className="bg-gray-50 px-6 py-3 grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-3 w-16" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          className="px-6 py-4 border-t border-gray-100 grid gap-4"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className="h-4" />
          ))}
        </div>
      ))}
    </div>
  )
}
