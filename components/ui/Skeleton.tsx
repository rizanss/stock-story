import { cn } from '@/lib/utils'

interface SkeletonBoxProps {
  className?: string
}

export function SkeletonBox({ className }: SkeletonBoxProps) {
  return (
    <div
      className={cn('animate-pulse bg-surface-2 border border-border', className)}
      style={{ backgroundImage: 'linear-gradient(90deg, transparent 0%, rgba(0,191,255,0.03) 50%, transparent 100%)', backgroundSize: '200% 100%' }}
      aria-hidden="true"
    />
  )
}

export function ChartSkeleton() {
  return (
    <SkeletonBox className="h-[280px] w-full md:h-[400px]" />
  )
}

export function TimelineItemSkeleton() {
  return (
    <div className="space-y-3" aria-hidden="true">
      {/* Event header row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SkeletonBox className="h-3 w-3 rounded-full" />
          <div className="space-y-1">
            <SkeletonBox className="h-3 w-24" />
            <SkeletonBox className="h-2.5 w-32" />
          </div>
        </div>
        <SkeletonBox className="h-5 w-14 rounded-full" />
      </div>
      {/* News card placeholder */}
      <div className="pl-5">
        <SkeletonBox className="h-[80px] w-full rounded-lg" />
      </div>
    </div>
  )
}
