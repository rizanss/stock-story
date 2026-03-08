import Link from 'next/link'
import SearchBar from '@/components/ui/SearchBar'

const EXAMPLE_TICKERS = ['AAPL', 'TSLA', 'NVDA', 'MSFT', 'AMZN', 'GOOGL']

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-16 overflow-hidden dot-grid">

      {/* Ambient glow orbs */}
      <div
        className="pointer-events-none absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #00BFFF 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full opacity-8 blur-[100px]"
        style={{ background: 'radial-gradient(circle, #00BFFF 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg space-y-10">

        {/* System label */}
        <div className="animate-fade-up-1 flex items-center gap-2 font-mono text-xs tracking-[0.25em] text-brand/70 uppercase">
          <span className="inline-block h-px w-8 bg-brand/40" />
          NEURAL MARKET INTELLIGENCE
          <span className="inline-block h-px w-8 bg-brand/40" />
        </div>

        {/* Hero */}
        <div className="animate-fade-up-2 space-y-3">
          <h1 className="text-5xl font-bold tracking-tight text-primary animate-flicker">
            STOCK
            <span className="ml-3 text-glow-cyan" style={{ color: 'var(--brand)' }}>
              STORY
            </span>
          </h1>
          <p className="font-mono text-sm text-secondary">
            <span className="text-brand/60">&gt; </span>
            Every chart has a story.
            <span className="ml-1 inline-block w-2 h-4 bg-brand/70 animate-blink" />
          </p>
        </div>

        {/* Search */}
        <div className="animate-fade-up-3">
          <SearchBar autoFocus />
        </div>

        {/* Example tickers */}
        <div className="animate-fade-up-4 space-y-3">
          <p className="font-mono text-xs text-secondary/60 tracking-widest uppercase">
            — Quick Access —
          </p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_TICKERS.map((ticker) => (
              <Link
                key={ticker}
                href={`/${ticker}`}
                className={[
                  'group relative font-mono text-xs tracking-wider',
                  'border border-border-bright bg-surface px-3 py-2',
                  'text-secondary transition-all duration-200',
                  'hover:border-brand/50 hover:text-brand hover:bg-surface-2',
                  'focus:outline-none focus:border-brand',
                  'min-h-[36px] flex items-center',
                ].join(' ')}
              >
                {ticker}
              </Link>
            ))}
          </div>
        </div>

        {/* Explainer */}
        <div className="animate-fade-up-5 border-t border-border pt-6">
          <div className="space-y-1 font-mono text-xs text-secondary/50">
            <p><span className="text-brand/50">01</span> &nbsp;Search any stock ticker</p>
            <p><span className="text-brand/50">02</span> &nbsp;Detect significant price movements</p>
            <p><span className="text-brand/50">03</span> &nbsp;Surface correlated news events</p>
          </div>
        </div>

      </div>
    </main>
  )
}
