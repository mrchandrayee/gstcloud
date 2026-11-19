"use client"
import { Skeleton, CardSkeleton, TableSkeleton } from "@/components/ui/skeleton"
import { Preview, Section } from "../_components/preview"

export default function LoadingPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Loading States</h1>
        <p className="text-gray-500">Skeleton loaders, spinners, and shimmer effects.</p>
      </div>

      <Section title="Skeleton Shapes">
        <Preview>
          <div className="space-y-4 max-w-sm">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <div className="flex gap-3">
              <Skeleton variant="circle" className="w-10 h-10" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <Skeleton variant="rect" className="h-32 w-full rounded-xl" />
          </div>
        </Preview>
      </Section>

      <Section title="Text Skeleton">
        <Preview>
          <div className="max-w-sm">
            <Skeleton variant="text" lines={4} />
          </div>
        </Preview>
      </Section>

      <Section title="Card Skeleton">
        <Preview>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </Preview>
      </Section>

      <Section title="Table Skeleton">
        <Preview>
          <TableSkeleton rows={4} cols={5} />
        </Preview>
      </Section>

      <Section title="Spinner">
        <Preview>
          <div className="flex items-center gap-6">
            {["sm", "md", "lg", "xl"].map((size, i) => (
              <div key={size} className="flex flex-col items-center gap-2">
                <div
                  className="border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin"
                  style={{ width: 16 + i * 8, height: 16 + i * 8 }}
                />
                <span className="text-xs text-gray-500">{size}</span>
              </div>
            ))}
          </div>
        </Preview>
      </Section>
    </div>
  )
}
