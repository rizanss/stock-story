import type { EnrichedEvent } from '@/types'
import NewsCard from './NewsCard'

interface TimelineProps {
  events: EnrichedEvent[]
}

function formatPrice(price: number): string {
  return price.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

function formatEventDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function Timeline({ events }: TimelineProps) {
  if (events.length === 0) return null

  return (
    <section aria-label="Price events timeline">
      <div className="space-y-4">
        {events.map((event) => {
          const isSpike = event.direction === 'spike'
          const dotColor = isSpike ? '#00E676' : '#FF1744'
          const dotGlow = isSpike
            ? '0 0 8px rgba(0,230,118,0.8), 0 0 16px rgba(0,230,118,0.4)'
            : '0 0 8px rgba(255,23,68,0.8), 0 0 16px rgba(255,23,68,0.4)'

          return (
            <div
              key={event.timestamp}
              id={`event-${event.timestamp}`}
              className="scroll-mt-4 group"
            >
              <div className="border border-border bg-surface transition-colors duration-200 group-hover:border-border-bright">
                {/* Event header bar */}
                <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-border">
                  <div className="flex items-center gap-3">
                    {/* Neon dot */}
                    <span
                      className="shrink-0 h-2.5 w-2.5 rounded-full"
                      style={{ background: dotColor, boxShadow: dotGlow }}
                      aria-hidden="true"
                    />

                    {/* Date + price */}
                    <div>
                      <time className="font-mono text-xs tracking-widest text-secondary uppercase" dateTime={event.date}>
                        {formatEventDate(event.date)}
                      </time>
                      <p className="font-mono text-xs text-secondary/40 mt-0.5">
                        {formatPrice(event.prevPrice)} → {formatPrice(event.price)}
                      </p>
                    </div>
                  </div>

                  {/* Change badge */}
                  <span
                    className={[
                      'shrink-0 border font-mono text-sm font-semibold px-3 py-1',
                      isSpike
                        ? 'border-spike/40 bg-spike-muted text-spike text-glow-spike'
                        : 'border-drop/40 bg-drop-muted text-drop text-glow-drop',
                    ].join(' ')}
                    aria-label={`${event.change > 0 ? 'Up' : 'Down'} ${Math.abs(event.change)}%`}
                  >
                    {event.change > 0 ? '+' : ''}{event.change}%
                  </span>
                </div>

                {/* News content area */}
                <div className="p-4">
                  {event.relatedNews.length > 0 ? (
                    <div className="space-y-2">
                      {event.relatedNews.map((news) => (
                        <NewsCard key={`${news.url}-${news.datetime}`} news={news} />
                      ))}
                    </div>
                  ) : (
                    <p className="font-mono text-xs text-secondary/40">
                      <span className="text-brand/30">&gt; </span>
                      NO CORRELATED SIGNALS FOUND
                    </p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
