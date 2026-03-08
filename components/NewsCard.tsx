import { ExternalLink } from 'lucide-react'
import type { NewsItem } from '@/types'

interface NewsCardProps {
  news: NewsItem
}

function formatDate(unixTimestamp: number): string {
  return new Date(unixTimestamp * 1000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function NewsCard({ news }: NewsCardProps) {
  return (
    <article className="group border border-border bg-base/60 p-3 transition-all duration-200 hover:border-brand/30 hover:bg-surface-2">
      {/* FEED label + source */}
      <div className="mb-2 flex items-center gap-2">
        <span className="font-mono text-[10px] tracking-[0.2em] text-brand/50 uppercase">FEED</span>
        <span className="h-px flex-1 bg-border" />
        <span className="font-mono text-[10px] text-secondary/50 truncate max-w-[120px]">{news.source}</span>
        <span className="font-mono text-[10px] text-secondary/40">·</span>
        <time
          className="shrink-0 font-mono text-[10px] text-secondary/40"
          dateTime={new Date(news.datetime * 1000).toISOString()}
        >
          {formatDate(news.datetime)}
        </time>
      </div>

      {/* Headline */}
      <p
        className="mb-3 text-sm font-medium text-primary/90 line-clamp-2 leading-snug group-hover:text-primary transition-colors"
        title={news.headline}
      >
        {news.headline}
      </p>

      {/* Read link */}
      <a
        href={news.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Read: ${news.headline}`}
        className="inline-flex items-center gap-1.5 font-mono text-xs tracking-wider text-brand/70 transition-all duration-200 hover:text-brand uppercase"
      >
        Access Report
        <ExternalLink className="h-3 w-3" aria-hidden="true" />
      </a>
    </article>
  )
}
