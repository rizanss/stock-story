# Stock Story — Architecture Document

**Version:** 1.0
**Date:** 2026-03-06
**Status:** Approved for MVP
**Author:** Winston (via BMAD Party Mode)

---

## 1. System Overview

Stock Story is a Next.js 14 full-stack web application with no separate backend service. All data fetching and business logic executes server-side via Next.js API Routes and Server Components. This approach keeps the architecture simple, secure, and deployable by a solo developer with zero DevOps overhead.

```
┌──────────────────────────────────────────────────┐
│                   BROWSER                        │
│  React Client Components (chart, interactions)  │
└────────────────────┬─────────────────────────────┘
                     │ HTTP
┌────────────────────▼─────────────────────────────┐
│              NEXT.JS APP (Vercel)                │
│                                                  │
│  Server Components → renders initial HTML        │
│  API Routes        → proxy to external APIs      │
│  fetch() cache     → 1 hour TTL                  │
└────────────────────┬─────────────────────────────┘
                     │ HTTPS + API Key
┌────────────────────▼─────────────────────────────┐
│              FINNHUB.IO API                      │
│                                                  │
│  /stock/candle     → OHLCV price data            │
│  /company-news     → news articles by ticker     │
└──────────────────────────────────────────────────┘
```

---

## 2. Technology Stack

| Layer | Technology | Version | Rationale |
|-------|-----------|---------|-----------|
| Framework | Next.js | 14 (App Router) | Full-stack, SSR, API routes, file-based routing, Vercel-native |
| Language | TypeScript | 5.x | Type safety critical for financial data structures |
| Styling | Tailwind CSS | 3.x | Utility-first, rapid iteration, no CSS file management |
| Chart Library | lightweight-charts | 4.x | TradingView OSS, built for financial time-series, handles large datasets |
| Price API | Finnhub.io | REST v1 | Free tier: 60 req/min, reliable OHLCV historical data |
| News API | Finnhub.io | REST v1 | Same API key as price data, company-news endpoint with date range |
| Deployment | Vercel | - | Zero-config Next.js deployment, free tier, global CDN |
| Cache | Next.js fetch cache | - | Built-in, revalidate: 3600 (1 hour TTL) |

---

## 3. Architecture Decision Records

### ADR-001: Single API Provider (Finnhub)

**Decision:** Use Finnhub.io for both price data and news data.

**Context:** Multiple API options were evaluated:
- NewsAPI.org: Free tier only covers 1 month historical news — insufficient for 1-year MVP scope
- Alpha Vantage: 25 requests/day free tier — too restrictive for any real usage
- Polygon.io: Strong price data but news endpoint requires paid plan
- Yahoo Finance (unofficial): No SDK guarantee, can break without notice, no news

**Chosen:** Finnhub provides both `/stock/candle` (OHLCV, historical) and `/company-news` (per ticker, date range) on the free tier with 60 req/min. One API key, consistent patterns, adequate free limits for MVP.

**Consequences:** If Finnhub rate limits become an issue post-launch, migrate price data to Polygon.io (free tier) while keeping Finnhub for news, or add Redis caching layer.

---

### ADR-002: Server-Side Data Fetching Only

**Decision:** All Finnhub API calls execute server-side in API Routes or Server Components. No direct browser-to-Finnhub calls.

**Context:** Exposing the API key in client-side code would allow any user to extract and abuse it, exhausting the free tier.

**Consequences:** Slightly more code (API Route layer), but API key is secure, responses are cacheable at the server layer, and initial page load contains data (no client-side loading spinners for critical content).

---

### ADR-003: No Database for MVP

**Decision:** Do not introduce a database or persistent storage for MVP.

**Context:** Data is fetched on-demand from Finnhub and cached by Next.js fetch cache for 1 hour. No user data is collected. No personalization features in MVP scope.

**Consequences:** Simple infrastructure. Post-MVP, if caching needs to be more aggressive or if API rate limits become a bottleneck, add Upstash Redis (serverless, free tier) as a persistent cache layer.

---

### ADR-004: lightweight-charts over Recharts

**Decision:** Use TradingView's `lightweight-charts` library instead of Recharts.

**Context:** Recharts is a general-purpose chart library. `lightweight-charts` was built specifically for financial time-series: handles thousands of data points without performance degradation, includes native crosshair, touch support, and zoom — all required features that would need custom implementation in Recharts.

**Consequences:** `lightweight-charts` is a client-only library (requires `'use client'` directive). Chart component is a Client Component wrapped in a Server Component page.

---

## 4. Project Structure

```
stock-story/
├── app/
│   ├── layout.tsx                     # Root layout: fonts, metadata, global styles
│   ├── page.tsx                       # Landing page (Server Component)
│   ├── [ticker]/
│   │   ├── page.tsx                   # Story page: fetches data, renders layout (Server Component)
│   │   ├── loading.tsx                # Skeleton loader (shown during SSR)
│   │   └── not-found.tsx              # 404 for invalid tickers
│   └── api/
│       ├── stock/
│       │   └── [ticker]/
│       │       └── route.ts           # GET /api/stock/AAPL → price candles
│       └── news/
│           └── [ticker]/
│               └── route.ts           # GET /api/news/AAPL → company news
│
├── components/
│   ├── ui/
│   │   ├── SearchBar.tsx              # Ticker search input + submit
│   │   └── Skeleton.tsx               # Reusable skeleton loading components
│   ├── StoryChart.tsx                 # Chart + event marker overlay (Client Component)
│   ├── NewsCard.tsx                   # Single news item card
│   └── Timeline.tsx                   # Vertical events + news list
│
├── lib/
│   ├── finnhub.ts                     # Finnhub API client functions
│   ├── detectEvents.ts                # Price event detection algorithm
│   └── correlateNews.ts              # News-to-event matching algorithm
│
├── types/
│   └── index.ts                       # All shared TypeScript interfaces
│
├── public/
│   └── og-default.png                 # Default Open Graph image
│
├── .env.local                         # FINNHUB_API_KEY (never committed)
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## 5. Data Flow

### Full Request Lifecycle: User visits /AAPL

```
1. Browser requests /AAPL

2. Next.js executes app/[ticker]/page.tsx on server
   ├── Calls /api/stock/AAPL (or directly calls lib/finnhub.getCandles)
   │   └── Finnhub /stock/candle?symbol=AAPL&resolution=D&from=...&to=...
   │       Response: { c: [prices], t: [timestamps], h, l, v, s }
   │       Cached: next: { revalidate: 3600 }
   │
   └── Calls /api/news/AAPL (or directly calls lib/finnhub.getNews)
       └── Finnhub /company-news?symbol=AAPL&from=YYYY-MM-DD&to=YYYY-MM-DD
           Response: [{ headline, datetime, url, summary, source }]
           Cached: next: { revalidate: 3600 }

3. Server runs lib/detectEvents(closes, timestamps, threshold=0.03)
   └── Returns: PriceEvent[] — array of dates with >=3% movement

4. Server runs lib/correlateNews(events, news, windowDays=3)
   └── Returns: EnrichedEvent[] — events with relatedNews[] attached

5. Server renders full HTML with:
   ├── <StoryChart candles={candles} events={enrichedEvents} />
   └── <Timeline events={enrichedEvents} />

6. Browser receives complete HTML (no layout shift for data)
   └── lightweight-charts hydrates chart client-side
```

---

## 6. API Contracts

### Internal: GET /api/stock/[ticker]

**Response (success):**
```typescript
{
  ticker: string
  candles: {
    closes: number[]
    timestamps: number[]   // Unix timestamps (seconds)
    highs: number[]
    lows: number[]
    opens: number[]
    volumes: number[]
  }
}
```

**Response (error):**
```typescript
{ error: string }  // HTTP 404 or 500
```

### Internal: GET /api/news/[ticker]

**Response (success):**
```typescript
{
  ticker: string
  news: Array<{
    headline: string
    summary: string
    url: string
    datetime: number   // Unix timestamp
    source: string
  }>
}
```

---

## 7. Key Algorithms

### 7.1 Event Detection (`lib/detectEvents.ts`)

```typescript
export interface PriceEvent {
  date: string           // ISO date: "2024-08-05"
  timestamp: number      // Unix timestamp
  price: number          // Closing price
  prevPrice: number      // Previous day closing price
  change: number         // Percentage change (e.g., -4.23)
  direction: 'spike' | 'drop'
}

export function detectEvents(
  closes: number[],
  timestamps: number[],
  threshold = 0.03
): PriceEvent[] {
  const events: PriceEvent[] = []

  for (let i = 1; i < closes.length; i++) {
    const change = (closes[i] - closes[i - 1]) / closes[i - 1]

    if (Math.abs(change) >= threshold) {
      events.push({
        date: new Date(timestamps[i] * 1000).toISOString().split('T')[0],
        timestamp: timestamps[i],
        price: closes[i],
        prevPrice: closes[i - 1],
        change: parseFloat((change * 100).toFixed(2)),
        direction: change > 0 ? 'spike' : 'drop'
      })
    }
  }

  return events
}
```

### 7.2 News Correlation (`lib/correlateNews.ts`)

```typescript
export interface NewsItem {
  headline: string
  summary: string
  url: string
  datetime: number
  source: string
}

export interface EnrichedEvent extends PriceEvent {
  relatedNews: NewsItem[]
}

export function correlateNews(
  events: PriceEvent[],
  news: NewsItem[],
  windowDays = 3
): EnrichedEvent[] {
  const windowMs = windowDays * 24 * 60 * 60 * 1000

  return events.map(event => {
    const eventMs = event.timestamp * 1000

    const relatedNews = news
      .filter(n => {
        const newsMs = n.datetime * 1000
        return newsMs >= eventMs - windowMs && newsMs <= eventMs + windowMs
      })
      .sort((a, b) =>
        Math.abs(a.datetime * 1000 - eventMs) -
        Math.abs(b.datetime * 1000 - eventMs)
      )
      .slice(0, 3)

    return { ...event, relatedNews }
  })
}
```

---

## 8. Security

| Concern | Mitigation |
|---------|-----------|
| API key exposure | Stored in `.env.local`, accessed only in server-side code (API Routes, Server Components). Never sent to browser. |
| Rate limit abuse | API routes can add IP-based rate limiting post-MVP if needed (e.g., using `@upstash/ratelimit`) |
| User data | No user data collected. No cookies. No analytics in MVP. |
| XSS | React escapes all dynamic content by default. News headlines rendered as text, not innerHTML. |
| Open redirect | Navigation limited to internal routes + news URLs (external links in new tab) |

---

## 9. Performance Strategy

| Optimization | Implementation |
|-------------|----------------|
| Server-side data fetch | No client-side loading for initial data |
| Next.js fetch cache | 1 hour TTL prevents redundant API calls |
| lightweight-charts | Handles 250+ data points at 60fps |
| Skeleton loaders | Perceived performance during SSR |
| Vercel CDN | Static assets cached at edge globally |

---

## 10. Environment Variables

```bash
# .env.local (never committed to git)
FINNHUB_API_KEY=your_finnhub_api_key_here
```

Only one environment variable required for MVP.

---

## 11. Deployment

**Platform:** Vercel (free tier)

**Deploy steps:**
1. Push to GitHub
2. Connect repo to Vercel
3. Add `FINNHUB_API_KEY` to Vercel environment variables
4. Deploy (automatic on every push to main)

**Domain:** Can use Vercel's default `stockstory.vercel.app` for MVP, or attach custom domain.
