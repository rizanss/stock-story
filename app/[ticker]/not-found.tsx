import Link from 'next/link'
import SearchBar from '@/components/ui/SearchBar'

const EXAMPLE_TICKERS = ['AAPL', 'TSLA', 'NVDA']

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-md space-y-6 text-center">
        {/* Emoji */}
        <p className="text-4xl select-none" aria-hidden="true">
          ( _ _ )
        </p>

        {/* Message */}
        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-primary">
            Ticker not found
          </h1>
          <p className="text-sm text-secondary">
            This ticker doesn&apos;t exist or has no price data for the past year.
          </p>
        </div>

        {/* Search */}
        <SearchBar autoFocus placeholder="Try another ticker..." />

        {/* Example chips */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-secondary">Or try:</span>
          {EXAMPLE_TICKERS.map((ticker) => (
            <Link
              key={ticker}
              href={`/${ticker}`}
              className={[
                'rounded-full border border-border bg-surface',
                'px-3 py-1 text-sm font-mono text-accent',
                'transition-colors duration-150',
                'hover:border-accent hover:text-primary',
                'focus:outline-none focus:ring-2 focus:ring-brand/50',
                'min-h-[44px] flex items-center',
              ].join(' ')}
            >
              {ticker}
            </Link>
          ))}
        </div>

        {/* Home link */}
        <Link
          href="/"
          className="inline-block text-sm text-brand hover:underline focus:outline-none"
        >
          ← Back to home
        </Link>
      </div>
    </main>
  )
}
