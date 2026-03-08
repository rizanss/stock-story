import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getYahooCandles, YahooError } from '@/lib/yahoo'
import { getNewsForEvents, FinnhubError } from '@/lib/finnhub'
import { detectEvents } from '@/lib/detectEvents'
import { correlateNews } from '@/lib/correlateNews'
import StoryChart from '@/components/StoryChart'
import Timeline from '@/components/Timeline'
import SearchBar from '@/components/ui/SearchBar'
import type { NewsItem } from '@/types'

interface PageProps {
  params: { ticker: string }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const ticker = params.ticker.toUpperCase()

  return {
    title: `${ticker} — Stock Story`,
    description: `See the news behind ${ticker}'s price movements over the past year.`,
    openGraph: {
      title: `${ticker} — Stock Story`,
      description: `See the news behind ${ticker}'s price movements over the past year.`,
      type: 'website',
    },
    twitter: {
      card: 'summary',
    },
  }
}

export default async function TickerPage({ params }: PageProps) {
  const ticker = params.ticker.toUpperCase()

  // Step 1: Fetch price data
  let yahooResult
  try {
    yahooResult = await getYahooCandles(ticker)
  } catch (err) {
    if (err instanceof YahooError && err.status === 404) notFound()
    throw err
  }

  const { candles, meta } = yahooResult

  if (!candles.c || candles.c.length === 0) notFound()

  // Step 2: Detect events from price data
  const events = detectEvents(candles.c, candles.t)

  // Step 3: Fetch news ONLY for the windows around detected events.
  const rawNews = events.length > 0
    ? await getNewsForEvents(ticker, events).catch(() => [])
    : []

  // Normalize to internal NewsItem shape
  const news: NewsItem[] = rawNews.map((item) => ({
    headline: item.headline,
    summary: item.summary,
    url: item.url,
    datetime: item.datetime,
    source: item.source,
  }))

  // Correlate and sort from latest to oldest
  const enrichedEvents = correlateNews(events, news)
  enrichedEvents.sort((a, b) => b.timestamp - a.timestamp)

  const candleData = {
    closes: candles.c,
    timestamps: candles.t,
    highs: candles.h,
    lows: candles.l,
    opens: candles.o,
    volumes: candles.v,
  }

  // Company info from Yahoo meta
  const companyName = meta.longName || meta.shortName || ticker
  const exchange = meta.fullExchangeName || meta.exchangeName || ''
  const latestClose = meta.regularMarketPrice ?? candles.c[candles.c.length - 1]
  const prevClose = meta.regularMarketPreviousClose ?? candles.c[candles.c.length - 2]
  const dayChange = prevClose && prevClose !== 0
    ? ((latestClose - prevClose) / prevClose) * 100
    : 0

  const isPositive = dayChange >= 0

  return (
    <div className="min-h-screen bg-base dot-grid">

      {/* Nav bar */}
      <nav className="sticky top-0 z-20 border-b border-border bg-base/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center gap-4 px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 font-mono text-xs tracking-widest text-secondary transition-colors hover:text-brand focus:outline-none focus:text-brand uppercase"
            aria-label="Back to home"
          >
            <span className="text-brand/60">←</span>
            <span className="hidden sm:inline">STOCK STORY</span>
          </Link>
          <div className="flex-1">
            <SearchBar className="max-w-xs ml-auto" />
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-4xl px-4 py-8 space-y-6">

        {/* Stock header */}
        <header className="animate-fade-up space-y-4">
          {/* Status row */}
          <div className="flex items-center gap-2 font-mono text-xs text-secondary/60 tracking-widest uppercase">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand animate-glow-pulse" style={{ boxShadow: '0 0 6px #00BFFF' }} />
            LIVE MARKET DATA
            {exchange && <span className="text-border-bright">·</span>}
            {exchange && <span>{exchange}</span>}
          </div>

          {/* Company name + ticker */}
          <div>
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-primary">{companyName}</h1>
              <span className="font-mono text-sm tracking-[0.2em] text-brand/80 border border-brand/30 px-2 py-0.5">{ticker}</span>
            </div>
          </div>

          {/* Price row */}
          <div className="flex flex-wrap items-baseline gap-4">
            <span className="font-mono text-4xl font-semibold text-primary">
              ${latestClose.toFixed(2)}
            </span>
            <span
              className={[
                'font-mono text-lg font-medium',
                isPositive ? 'text-spike text-glow-spike' : 'text-drop text-glow-drop',
              ].join(' ')}
            >
              {isPositive ? '+' : ''}{dayChange.toFixed(2)}%
            </span>
            <span className="font-mono text-xs text-secondary/50 tracking-wider">
              {new Date(candles.t[candles.t.length - 1] * 1000).toLocaleDateString(
                'en-US',
                { month: 'short', day: 'numeric', year: 'numeric' },
              )}
            </span>
          </div>
        </header>

        {/* Chart */}
        <div className="corner-bracket border border-border bg-surface overflow-hidden">
          <div className="border-b border-border px-4 py-2 flex items-center gap-2">
            <span className="font-mono text-xs text-brand/60 tracking-widest uppercase">Price Chart</span>
            <span className="ml-auto font-mono text-xs text-secondary/40">1Y · 1D</span>
          </div>
          <StoryChart candles={candleData} events={enrichedEvents} />
        </div>

        {/* Event count summary */}
        {enrichedEvents.length > 0 && (
          <div className="flex items-center gap-3 font-mono text-xs text-secondary/60">
            <span className="text-brand">{enrichedEvents.length}</span>
            <span>event{enrichedEvents.length !== 1 ? 's' : ''} detected</span>
            <span className="text-border-bright">·</span>
            <span>threshold ±3%</span>
          </div>
        )}

        {/* Story section */}
        <section>
          <div className="mb-5 flex items-center gap-3">
            <span className="font-mono text-xs tracking-[0.3em] text-brand/60 uppercase">Signal Log</span>
            <span className="flex-1 h-px bg-border" />
          </div>

          {enrichedEvents.length === 0 ? (
            <div className="corner-bracket border border-border bg-surface p-10 text-center">
              <p className="font-mono text-sm text-secondary/60">
                <span className="text-brand/40">&gt; </span>
                NO SIGNIFICANT SIGNALS DETECTED
              </p>
              <p className="mt-2 font-mono text-xs text-secondary/30">
                No single-day moves of ±3% or more in the past year.
              </p>
            </div>
          ) : (
            <Timeline events={enrichedEvents} />
          )}
        </section>
      </main>
    </div>
  )
}
