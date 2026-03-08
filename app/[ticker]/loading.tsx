import { ChartSkeleton, TimelineItemSkeleton, SkeletonBox } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <div className="min-h-screen bg-base dot-grid">
      {/* Nav skeleton */}
      <div className="sticky top-0 z-20 border-b border-border bg-base/95">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-3">
          <SkeletonBox className="h-4 w-20" />
          <SkeletonBox className="ml-auto h-14 w-48" />
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
        {/* Status row skeleton */}
        <SkeletonBox className="h-3 w-36" />

        {/* Header skeleton */}
        <div className="space-y-3">
          <div className="flex items-baseline gap-3">
            <SkeletonBox className="h-8 w-44" />
            <SkeletonBox className="h-5 w-16" />
          </div>
          <div className="flex items-baseline gap-4">
            <SkeletonBox className="h-10 w-28" />
            <SkeletonBox className="h-6 w-16" />
          </div>
        </div>

        {/* Chart skeleton */}
        <div className="border border-border overflow-hidden">
          <div className="border-b border-border px-4 py-2">
            <SkeletonBox className="h-3 w-20" />
          </div>
          <ChartSkeleton />
        </div>

        {/* Event count skeleton */}
        <SkeletonBox className="h-3 w-40" />

        {/* Timeline heading */}
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <SkeletonBox className="h-3 w-20" />
            <SkeletonBox className="h-px flex-1" />
          </div>

          {/* Timeline items */}
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="border border-border">
                <div className="border-b border-border px-4 py-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <SkeletonBox className="h-2.5 w-2.5 rounded-full" />
                      <div className="space-y-1">
                        <SkeletonBox className="h-3 w-24" />
                        <SkeletonBox className="h-2.5 w-32" />
                      </div>
                    </div>
                    <SkeletonBox className="h-8 w-16" />
                  </div>
                </div>
                <div className="p-4">
                  <SkeletonBox className="h-[72px] w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
