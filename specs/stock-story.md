---
title: "Stock Story - Implementation Plan"
type: feat
date: 2026-03-06
status: ready
bmad_source: _bmad-output/
---

# Plan: Stock Story

## Overview

Stock Story is a Next.js 14 full-stack web application that transforms stock charts from cold data visualizations into interactive narratives. Users search any NYSE/NASDAQ ticker and receive a timeline correlating significant price movements with the news events that drove them.

**Tagline:** Every chart has a story.

**Key Deliverables:**
- E1: Core Infrastructure — Next.js 14 setup, Finnhub API client, TypeScript types
- E2: Price Data & Chart — API route, event detection algorithm, interactive chart with markers
- E3: News Correlation — News API route, correlation algorithm, NewsCard + Timeline components
- E4: Search, Landing & Sharing — Landing page, SearchBar, Story page layout, Open Graph
- E5: Polish, Error States & Deploy — Error handling, skeletons, mobile audit, Vercel deploy

**Architecture Note:**
Next.js 14 App Router (full-stack, no separate backend). All Finnhub API calls execute server-side. Single API provider (Finnhub) for both price data and news. No database — Next.js fetch cache with 1-hour TTL. Deployed to Vercel free tier.

---

## Task Description

Stock Story fetches 1 year of daily closing prices for any global stock ticker, automatically detects significant price movements (>=3% daily change), and correlates those events with news articles published within a +-3 day window. The result is a shareable narrative timeline at `/{TICKER}` — no login required.

The app consists of: a landing page with search, a story page with an interactive lightweight-charts line chart overlaid with event markers, and a vertical timeline of enriched events with up to 3 news cards per event.

---

## Objective

1. Build a working, publicly deployable MVP of Stock Story within the defined scope
2. Implement all 5 epics and 16 stories with full acceptance criteria met
3. Achieve target performance: LCP < 3s, chart render < 500ms, mobile-responsive at 375px
4. Ensure zero API key exposure in client-side code
5. Deploy to Vercel with production smoke test passing (AAPL search → events visible → news populated)

---

## Problem Statement

Retail investors face cognitive overload when analyzing stock performance. The current workflow is fragmented: open chart, notice a spike, open new tab, search news, read articles, try to connect the dots — all manually. Stock Story consolidates this into one view.

---

## Proposed Solution

Next.js 14 App Router as the full-stack framework. Server Components fetch price and news data server-side, run event detection and news correlation algorithms, then pass enriched data to Client Components for rendering. The chart (`lightweight-charts`) hydrates client-side. All Finnhub API calls are proxied through internal API Routes to protect the API key.

**Key algorithms:**
- `detectEvents()`: Scans closing prices for days where `|change| >= 3%`, returns `PriceEvent[]`
- `correlateNews()`: For each price event, finds news within ±3 days, sorts by proximity, limits to 3 items

---

## Relevant Files

### New Files to Create

```
app/
  layout.tsx                        # Root layout: Inter + JetBrains Mono fonts, dark class on <html>
  page.tsx                          # Landing page (Server Component)
  [ticker]/
    page.tsx                        # Story page: fetches data, generateMetadata, renders layout
    loading.tsx                     # Skeleton loader for SSR
    not-found.tsx                   # 404 for invalid/unknown tickers
  api/
    stock/[ticker]/route.ts         # GET /api/stock/[ticker] — proxies Finnhub candle data
    news/[ticker]/route.ts          # GET /api/news/[ticker] — proxies Finnhub company news

components/
  ui/
    SearchBar.tsx                   # Ticker input + submit (used on landing + story page header)
    Skeleton.tsx                    # Reusable animated shimmer placeholders
  StoryChart.tsx                    # Client Component: lightweight-charts line chart + event marker overlays
  NewsCard.tsx                      # Single news item: headline, source, date, read link
  Timeline.tsx                      # Vertical list of EnrichedEvents with NewsCards

lib/
  finnhub.ts                        # getCandles(ticker, from, to) + getNews(ticker, from, to)
  detectEvents.ts                   # detectEvents(closes, timestamps, threshold?) → PriceEvent[]
  correlateNews.ts                  # correlateNews(events, news, windowDays?) → EnrichedEvent[]

types/
  index.ts                          # FinnhubCandles, FinnhubNewsItem, PriceEvent, EnrichedEvent, NewsItem

public/
  og-default.png                    # Default Open Graph image

.env.local                          # FINNHUB_API_KEY (never committed)
next.config.ts
tailwind.config.ts
tsconfig.json
```

---

## Implementation Phases

### Phase 1: Core Infrastructure (E1)

**Business Value:** Foundation for all subsequent work. Cannot build anything without this.

**Stories:** 1.1, 1.2, 1.3

**Tasks:**

#### 1.1 Project Initialization
- **Story:** 1.1
- **Depends On:** none
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** false

**Implementation:**
- Run: `npx create-next-app@latest stock-story --typescript --tailwind --app --no-src-dir`
- Install additional packages: `npm install lightweight-charts lucide-react`
- Configure `tailwind.config.ts`: add `darkMode: 'class'`, add JetBrains Mono font reference
- Create `.env.local` with `FINNHUB_API_KEY=your_key_here`
- Add `dark` class to `<html>` in `app/layout.tsx`
- Set up Inter and JetBrains Mono via `next/font/google`

**Acceptance Criteria:**
- [ ] Next.js 14 App Router project created with TypeScript and Tailwind
- [ ] TypeScript strict mode enabled in `tsconfig.json`
- [ ] `lightweight-charts` and `lucide-react` installed
- [ ] `.env.local` created with `FINNHUB_API_KEY` placeholder
- [ ] `npm run dev` runs on port 3000 without errors
- [ ] Initial deploy to Vercel succeeds (empty app)

---

#### 1.2 Finnhub API Client
- **Story:** 1.2
- **Depends On:** 1.1
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** false

**Implementation:**
- Create `lib/finnhub.ts` with two exported async functions
- `getCandles(ticker, from, to)`: calls `https://finnhub.io/api/v1/stock/candle?symbol={ticker}&resolution=D&from={from}&to={to}&token={key}`
- `getNews(ticker, from, to)`: calls `https://finnhub.io/api/v1/company-news?symbol={ticker}&from={from}&to={to}&token={key}`
- Both use `fetch()` with `{ next: { revalidate: 3600 } }` for 1-hour cache
- API key sourced from `process.env.FINNHUB_API_KEY` only (never passed to client)
- Throw typed errors on non-200 responses or when Finnhub returns `s: "no_data"`

**Acceptance Criteria:**
- [ ] `lib/finnhub.ts` exports `getCandles` and `getNews`
- [ ] Both functions use `fetch()` with `revalidate: 3600`
- [ ] API key only read from `process.env.FINNHUB_API_KEY`
- [ ] Typed errors thrown on non-200 or `s: "no_data"` responses
- [ ] Manual test: `getCandles('AAPL', ...)` returns valid price data

---

#### 1.3 TypeScript Types Foundation
- **Story:** 1.3
- **Depends On:** 1.2
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** false

**Implementation:**
Create `types/index.ts` with all shared interfaces. Use the exact shapes from the architecture doc:

```typescript
// Raw Finnhub candle response
interface FinnhubCandles { c: number[]; t: number[]; h: number[]; l: number[]; o: number[]; v: number[]; s: string }

// Raw Finnhub news item
interface FinnhubNewsItem { headline: string; summary: string; url: string; datetime: number; source: string }

// Detected price movement
interface PriceEvent { date: string; timestamp: number; price: number; prevPrice: number; change: number; direction: 'spike' | 'drop' }

// Normalized news item
interface NewsItem { headline: string; summary: string; url: string; datetime: number; source: string }

// PriceEvent enriched with correlated news
interface EnrichedEvent extends PriceEvent { relatedNews: NewsItem[] }
```

**Acceptance Criteria:**
- [ ] All 5 interfaces defined in `types/index.ts`
- [ ] No `any` types used anywhere in the codebase
- [ ] All interfaces exported and importable from `@/types`

---

### Phase 2: Price Data & Chart (E2)

**Business Value:** Core visual feature — the chart is what users see first.

**Stories:** 2.1, 2.2, 2.3, 2.4

**Tasks:**

#### 2.1 Stock Price API Route
- **Story:** 2.1
- **Depends On:** 1.3
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** false

**Implementation:**
- Create `app/api/stock/[ticker]/route.ts`
- Calculate `from` = Unix timestamp for today minus 365 days
- Calculate `to` = Unix timestamp for today
- Call `lib/finnhub.getCandles(ticker, from, to)`
- Return shaped response: `{ ticker, candles: { closes, timestamps, highs, lows, opens, volumes } }`
- On Finnhub `s: "no_data"` or ticker not found: return `NextResponse.json({ error: '...' }, { status: 404 })`
- Never include `FINNHUB_API_KEY` in response body

**Acceptance Criteria:**
- [ ] `GET /api/stock/[ticker]` returns 1 year of OHLCV data shaped to `StockApiResponse`
- [ ] `from` = today - 365 days, `to` = today (Unix timestamps)
- [ ] Invalid ticker returns HTTP 404 `{ error: string }`
- [ ] Finnhub `s: "no_data"` returns HTTP 404
- [ ] API key never in response body
- [ ] `curl /api/stock/AAPL` returns valid data; `curl /api/stock/INVALIDXYZ` returns 404

---

#### 2.2 Event Detection Algorithm
- **Story:** 2.2
- **Depends On:** 2.1
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** false

**Implementation:**
Implement exact algorithm from architecture doc in `lib/detectEvents.ts`:
```typescript
export function detectEvents(closes: number[], timestamps: number[], threshold = 0.03): PriceEvent[] {
  // Loop i=1..n, compute change = (closes[i] - closes[i-1]) / closes[i-1]
  // If Math.abs(change) >= threshold, push PriceEvent
  // change field = parseFloat((change * 100).toFixed(2))
  // direction = change > 0 ? 'spike' : 'drop'
}
```
Handle edge cases: empty array returns `[]`, single element returns `[]`, NaN values skipped.

**Acceptance Criteria:**
- [ ] `detectEvents` exported from `lib/detectEvents.ts`
- [ ] Default threshold `0.03` (3%)
- [ ] Returns `PriceEvent[]` with `change` as percentage (e.g., `-4.23`, not `-0.0423`)
- [ ] `direction` = `'spike'` for positive, `'drop'` for negative
- [ ] Empty/single-element arrays return `[]` without errors
- [ ] Unit tested with a mock dataset containing known spike/drop days

---

#### 2.3 Interactive Price Chart Component
- **Story:** 2.3
- **Depends On:** 2.2
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** false

**Implementation:**
Create `components/StoryChart.tsx` as `'use client'`. Initialize `lightweight-charts` in `useEffect`. Apply dark theme from UX spec:
- `layout.background.color: '#0F1117'`, `textColor: '#8B8FA8'`
- `grid.vertLines.color: '#1E2130'`, `grid.horzLines.color: '#1E2130'`
- Line series: `color: '#6C8EF5'`, `lineWidth: 2`
- Chart fills container width (`autoSize: true` or ResizeObserver)
- Height: 260px mobile / 380px desktop (via Tailwind responsive classes on wrapper)
- `CrosshairMode.Normal` for hover interaction

**Acceptance Criteria:**
- [ ] `StoryChart` is a `'use client'` component using `lightweight-charts`
- [ ] Renders 1 year of closing prices as a line series
- [ ] Hovering shows crosshair with date and price
- [ ] Full container width, correct heights at mobile/desktop
- [ ] Dark theme matches design system colors
- [ ] No errors on 375px viewport

---

#### 2.4 Event Markers on Chart
- **Story:** 2.4
- **Depends On:** 2.3
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** false

**Implementation:**
Add event marker overlays to `StoryChart.tsx`. Use `chart.timeScale().timeToCoordinate(time)` and `series.priceToCoordinate(price)` to position absolute-positioned divs. Each marker is a 10x10px circle:
- Spike: `background: #22C55E`; Drop: `background: #EF4444`
- Border: `2px solid rgba(255,255,255,0.2)`; `cursor: pointer`
- On click: `document.getElementById(`event-${event.timestamp}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })`
- Recalculate positions on chart resize

**Acceptance Criteria:**
- [ ] Green markers at spike events, red markers at drop events
- [ ] Markers positioned at correct date/price coordinates
- [ ] Clicking a marker scrolls to the corresponding timeline item (`id="event-{timestamp}"`)
- [ ] Markers visible on mobile and desktop
- [ ] Hover: `scale(1.3)` transition 150ms
- [ ] Markers don't obscure chart readability

---

### Phase 3: News Correlation — The Story Layer (E3)

**Business Value:** This is the differentiator. Without news correlation, it's just a chart.

**Stories:** 3.1, 3.2, 3.3, 3.4

**Tasks:**

#### 3.1 News API Route
- **Story:** 3.1
- **Depends On:** 1.3
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** true (can run alongside 2.x tasks after 1.3)

**Implementation:**
- Create `app/api/news/[ticker]/route.ts`
- Calculate `from` and `to` as `YYYY-MM-DD` strings (Finnhub company-news format)
- Call `lib/finnhub.getNews(ticker, from, to)`
- Return `{ ticker, news: NewsItem[] }`
- Empty news array is a valid response (not a 404)
- API errors return HTTP 500 `{ error: string }`

**Acceptance Criteria:**
- [ ] `GET /api/news/[ticker]` returns 1 year of news
- [ ] `from`/`to` formatted as `YYYY-MM-DD` strings
- [ ] Empty news returns `{ ticker, news: [] }` (not error)
- [ ] API errors return HTTP 500
- [ ] API key never exposed in response
- [ ] `curl /api/news/AAPL` returns array of news items

---

#### 3.2 News Correlation Algorithm
- **Story:** 3.2
- **Depends On:** 3.1, 2.2
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** false

**Implementation:**
Implement exact algorithm from architecture doc in `lib/correlateNews.ts`:
```typescript
export function correlateNews(events: PriceEvent[], news: NewsItem[], windowDays = 3): EnrichedEvent[] {
  const windowMs = windowDays * 24 * 60 * 60 * 1000
  return events.map(event => {
    const eventMs = event.timestamp * 1000
    const relatedNews = news
      .filter(n => { const nMs = n.datetime * 1000; return nMs >= eventMs - windowMs && nMs <= eventMs + windowMs })
      .sort((a, b) => Math.abs(a.datetime * 1000 - eventMs) - Math.abs(b.datetime * 1000 - eventMs))
      .slice(0, 3)
    return { ...event, relatedNews }
  })
}
```

**Acceptance Criteria:**
- [ ] `correlateNews` exported from `lib/correlateNews.ts`
- [ ] Default window `3` days
- [ ] Returns `EnrichedEvent[]` with `relatedNews` array on every event
- [ ] News sorted by proximity to event date (closest first)
- [ ] Max 3 news items per event
- [ ] Events with no matching news get `relatedNews: []`
- [ ] Unit tested with: multiple matches, no match, overlap between events

---

#### 3.3 NewsCard Component
- **Story:** 3.3
- **Depends On:** 3.2
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** true (can run alongside 3.4)

**Implementation:**
Create `components/NewsCard.tsx`. Apply design from UX spec:
- Background: `#1E2232` (surface + slight lift)
- Border: `1px solid #2A2D3A`, `rounded-lg`, `p-4`
- Headline: `text-sm font-medium text-primary`, 2-line clamp (`-webkit-line-clamp: 2`)
- Source + date: `text-xs text-secondary`
- "Read" link: `target="_blank" rel="noopener noreferrer"`, external link icon from `lucide-react`
- Card hover: border brightens, `translateY(-1px)` 150ms
- Only the "Read" link/icon is clickable — not the entire card

**Acceptance Criteria:**
- [ ] Renders headline (2-line clamp), source, formatted date, read link
- [ ] Read link opens in new tab with `rel="noopener noreferrer"`
- [ ] Read link includes `aria-label` with headline text
- [ ] No broken layout on unusually long headline/source
- [ ] Hover state applied correctly

---

#### 3.4 Story Timeline Component
- **Story:** 3.4
- **Depends On:** 3.3
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** true (can run alongside 3.3)

**Implementation:**
Create `components/Timeline.tsx`. Each `EnrichedEvent` renders as a timeline item:
- `id="event-{event.timestamp}"` for scroll targeting from chart markers
- Event dot: 12px circle, `#22C55E` spike / `#EF4444` drop
- Date: `text-sm text-secondary` using `<time>` element
- Change badge: pill, mono font, green/red background (from design system)
- Price detail: `text-xs text-secondary font-mono` — show `prevPrice → price`
- `relatedNews.length > 0`: render `<NewsCard>` for each item
- `relatedNews.length === 0`: "No news found for this event." in muted text
- Divider `<hr>` with `border-border` between events
- Chronological order (oldest first)

**Acceptance Criteria:**
- [ ] All `EnrichedEvent[]` rendered in chronological order
- [ ] Each item: date, closing price (USD format), change badge (green/red)
- [ ] `id="event-{timestamp}"` on each item for scroll targeting
- [ ] `relatedNews` rendered as `NewsCard` components
- [ ] Empty `relatedNews` shows "No news found for this event."
- [ ] Timeline scrollable on long content
- [ ] Works on mobile (single column, no overflow)

---

### Phase 4: Search, Landing & Sharing (E4)

**Business Value:** Entry point and shareability — what makes users come back and share.

**Stories:** 4.1, 4.2, 4.3, 4.4

**Tasks:**

#### 4.1 Landing Page
- **Story:** 4.1
- **Depends On:** Phase 1 complete
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** true (can run parallel to E2/E3 after Phase 1)

**Implementation:**
Create `app/page.tsx` as a Server Component. Center content vertically on desktop. Apply dark theme. Layout from UX spec:
- "Stock Story" in `text-4xl font-bold`
- "Every chart has a story." in `text-lg text-secondary`
- `<SearchBar>` centered
- Ticker chips: AAPL, TSLA, NVDA, MSFT as `<Link>` pills styled as `rounded-full bg-surface border border-border`

**Acceptance Criteria:**
- [ ] App name, tagline, SearchBar, and 4 ticker chips visible
- [ ] Clicking a chip navigates to `/[TICKER]`
- [ ] Page responsive at 375px
- [ ] Page looks intentional (not blank white)

---

#### 4.2 SearchBar Component
- **Story:** 4.2
- **Depends On:** 4.1
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** false

**Implementation:**
Create `components/ui/SearchBar.tsx` as `'use client'`. Use `useRouter` for navigation. Uppercase input on `onChange`. On submit (Enter or button click): `router.push(`/${ticker.toUpperCase()}`)`. Height 48px, rounded-xl, search icon left (from `lucide-react`), arrow button right in brand blue. Auto-focus when `autoFocus` prop passed (used on landing page only).

**Acceptance Criteria:**
- [ ] Text input normalizes to uppercase on change
- [ ] Enter key or button click navigates to `/[ticker]`
- [ ] Empty input does not navigate
- [ ] Placeholder: "Enter a ticker (e.g. AAPL)"
- [ ] Focus state: `border-brand-primary ring-2 ring-brand-primary/30`
- [ ] `autoFocus` prop supported (used on landing, not story page header)

---

#### 4.3 Story Page Layout
- **Story:** 4.3
- **Depends On:** 2.4, 3.4, 4.2
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** false

**Implementation:**
Create `app/[ticker]/page.tsx` as Server Component with `generateMetadata`. Server-side:
1. Validate ticker (uppercase, max 10 chars)
2. Fetch price data via `lib/finnhub.getCandles` + news via `lib/finnhub.getNews` in parallel (`Promise.all`)
3. Run `detectEvents(candles.closes, candles.timestamps)`
4. Run `correlateNews(events, news)`
5. Optionally fetch company profile from Finnhub `/stock/profile2` for company name
6. Render: nav bar with home link + `<SearchBar>`, stock header (company name, ticker, exchange, last price), `<StoryChart candles={candles} events={enrichedEvents} />`, event count summary, "The Story" section with `<Timeline events={enrichedEvents} />`

Create `app/[ticker]/loading.tsx` with `<Skeleton>` layout.
Create `app/[ticker]/not-found.tsx` with friendly error + search input.

**Acceptance Criteria:**
- [ ] Page is a Server Component that fetches all data before rendering
- [ ] `Promise.all` used to fetch price and news in parallel
- [ ] Stock header shows company name (or just ticker if unavailable), exchange, last price
- [ ] `<StoryChart>` and `<Timeline>` both receive `enrichedEvents`
- [ ] `loading.tsx` shows skeleton layout
- [ ] `not-found.tsx` renders for unknown tickers with search + example tickers

---

#### 4.4 Shareable URLs & Open Graph
- **Story:** 4.4
- **Depends On:** 4.3
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** false

**Implementation:**
Add `generateMetadata` to `app/[ticker]/page.tsx`:
```typescript
export async function generateMetadata({ params }) {
  return {
    title: `${ticker} Story — Stock Story`,
    description: `See the news behind ${ticker}'s price movements over the past year.`,
    openGraph: {
      title: `${ticker} Story — Stock Story`,
      description: `...`,
      url: `https://stockstory.vercel.app/${ticker}`,
    },
    twitter: { card: 'summary' },
  }
}
```
Add `og-default.png` to `public/`.

**Acceptance Criteria:**
- [ ] `og:title` = "[TICKER] Story — Stock Story"
- [ ] `og:description` = "See the news behind [TICKER]'s price movements over the past year."
- [ ] `og:url` set to canonical URL
- [ ] `twitter:card` = `summary`
- [ ] URL works without auth
- [ ] Manual verification: pasting URL in iMessage/WhatsApp shows preview

---

### Phase 5: Polish, Error States & Deploy (E5)

**Business Value:** Shipability — this phase is what makes MVP shippable vs. broken-feeling.

**Stories:** 5.1, 5.2, 5.3, 5.4

**Tasks:**

#### 5.1 Error States
- **Story:** 5.1
- **Depends On:** 4.3
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** true (5.1, 5.2, 5.3 can run in parallel after 4.3)

**Implementation:**
- `not-found.tsx`: "We couldn't find [TICKER]..." with search input + example ticker chips. Use ASCII emoji `( _ _ )`.
- API error: use Next.js `error.tsx` with "Something went wrong" + retry button (`router.refresh()`)
- Quiet year: In `app/[ticker]/page.tsx`, when `enrichedEvents.length === 0`, render inline message instead of Timeline
- No news for event: handled in `Timeline.tsx` with "No news found for this event." (already in Story 3.4)
- All error states include `<SearchBar>` to try another ticker

**Acceptance Criteria:**
- [ ] Invalid ticker: `not-found.tsx` with friendly message and example tickers
- [ ] API fetch failure: `error.tsx` with "Try again" button
- [ ] No events: "Quiet year — no major price movements detected." with chart still visible
- [ ] No news for event: inline label in timeline item
- [ ] All error states include a way to search another ticker
- [ ] Error UI styled consistently (not raw Next.js error page)

---

#### 5.2 Loading Skeletons
- **Story:** 5.2
- **Depends On:** 4.3
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** true

**Implementation:**
Create `components/ui/Skeleton.tsx` with base `<SkeletonBox>` component using `bg-surface animate-pulse rounded-md`. Build `app/[ticker]/loading.tsx`:
- Chart skeleton: full width, 380px height rectangle
- 3x timeline item skeleton: dot + date row, then a news card placeholder (2 text lines + meta row)
- Skeleton layout visually matches actual page layout

**Acceptance Criteria:**
- [ ] `loading.tsx` shows chart placeholder + 3 timeline placeholders
- [ ] Skeleton uses `animate-pulse` shimmer effect
- [ ] Skeleton layout matches actual page (no jarring shift on load)

---

#### 5.3 Mobile Responsiveness Audit
- **Story:** 5.3
- **Depends On:** 4.3
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** true

**Implementation:**
Audit all pages at 375px (iPhone SE). Fix any issues found:
- Chart height: 260px mobile, 380px desktop (use Tailwind `md:h-[380px] h-[260px]`)
- Nav bar: home icon left, compressed search right on mobile
- Stock header: stacked layout on mobile
- Timeline: single column, no horizontal overflow
- Tap targets: all interactive elements min 44px height
- No horizontal scrollbar on any page

**Acceptance Criteria:**
- [ ] Landing page usable at 375px
- [ ] Chart scales correctly to mobile width
- [ ] Timeline items readable, no horizontal overflow
- [ ] News cards readable and tappable
- [ ] All tap targets >= 44px height
- [ ] No horizontal scrollbar on any page

---

#### 5.4 Production Deploy & Environment Config
- **Story:** 5.4
- **Depends On:** All above (5.1, 5.2, 5.3)
- **Assigned To:** builder
- **Agent Type:** general-purpose
- **Parallel:** false

**Implementation:**
- Ensure `.env.local` is in `.gitignore`
- Fix all TypeScript and ESLint errors (`npm run build` must pass clean)
- Create GitHub repository and push code
- Connect Vercel project to GitHub repo
- Add `FINNHUB_API_KEY` to Vercel environment variables
- Deploy and run manual smoke test

**Acceptance Criteria:**
- [ ] GitHub repository created and code pushed
- [ ] Vercel connected to GitHub
- [ ] `FINNHUB_API_KEY` in Vercel environment variables
- [ ] `npm run build` completes without TS or ESLint errors
- [ ] App accessible at Vercel URL
- [ ] Smoke test: search AAPL → chart loads → events visible → news cards populated
- [ ] `.env.local` not committed (in `.gitignore`)

---

## Acceptance Criteria

### Functional Requirements
- [ ] User can search any NYSE/NASDAQ ticker and navigate to `/{TICKER}`
- [ ] 1-year daily price chart renders as interactive line chart
- [ ] Price events (>=3% daily change) detected and shown as colored markers on chart
- [ ] Green markers for spikes, red markers for drops
- [ ] Each price event correlated with up to 3 news items within ±3 day window
- [ ] Timeline of all events shown below chart in chronological order
- [ ] Each timeline item shows date, price, % change badge, and news cards
- [ ] Clicking a chart marker scrolls to corresponding timeline item
- [ ] Events with no news show "No news found for this event."
- [ ] Invalid ticker shows friendly error with search input
- [ ] All pages accessible at `/{TICKER}` without authentication

### Non-Functional Requirements
- [ ] LCP < 3 seconds on average connection
- [ ] Chart renders within 500ms after data received
- [ ] Works on screens 375px and wider
- [ ] `FINNHUB_API_KEY` never exposed in client-side code or API responses
- [ ] Data cached for 1 hour (Next.js fetch cache `revalidate: 3600`)
- [ ] Semantic HTML (main, section, article, time elements)
- [ ] News card "Read" links include `aria-label` with headline
- [ ] Chart wrapped in `role="img"` with descriptive `aria-label`
- [ ] All animations respect `prefers-reduced-motion: reduce`

### Quality Gates
- [ ] `npm run build` passes with zero TypeScript errors
- [ ] `npm run build` passes with zero ESLint errors
- [ ] No `any` types in codebase
- [ ] No API keys in version control (`.env.local` in `.gitignore`)
- [ ] Production smoke test passes: AAPL → chart → events → news

---

## Dependencies & Prerequisites

### External Dependencies
| Dependency | Version | Purpose | Risk |
|------------|---------|---------|------|
| Next.js | 14 (App Router) | Full-stack framework | Low — stable, Vercel-native |
| TypeScript | 5.x | Type safety | Low |
| Tailwind CSS | 3.x | Styling | Low |
| lightweight-charts | 4.x | Financial chart library | Low — TradingView OSS, stable |
| lucide-react | latest | Icons | Low — tree-shakeable |
| Finnhub.io API | REST v1 | Price + news data | Medium — single external dependency; free tier: 60 req/min |

### API Constraints
- Finnhub free tier: 60 requests/minute
- `company-news` endpoint returns news for up to 1 year on free tier
- `stock/candle` returns OHLCV data with daily resolution on free tier
- `stock/profile2` for company name (optional, graceful fallback if unavailable)

---

## Risk Analysis & Mitigation

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Finnhub rate limit hit in production | Low | High | 1-hour fetch cache prevents most repeat calls; post-MVP add Upstash Redis |
| `company-news` returns no data for some tickers | Medium | Low | Empty news array is a valid response; "No news found" shown gracefully |
| `lightweight-charts` hydration issues (SSR/CSR mismatch) | Medium | Medium | Chart in `'use client'` component with `useEffect`, never server-rendered |
| Vercel free tier bandwidth limits | Low | Low | CDN caching at edge; static assets cached globally |
| Finnhub changes API structure | Low | High | Centralized `lib/finnhub.ts` means one place to fix |

---

## Team Orchestration

As team lead, you orchestrate a single fullstack builder agent through the 5 phases sequentially, with parallel execution where the dependency graph allows (notably: 3.1 can start alongside 2.x after Phase 1; 4.1 can start after Phase 1; 5.1/5.2/5.3 run in parallel).

### Team Members

#### Builder
- **Name:** builder
- **Role:** Fullstack (Next.js, TypeScript, Tailwind, API integration)
- **Agent Type:** general-purpose
- **Resume:** true
- **Responsibilities:** All implementation tasks across all 5 phases. Implements API routes, lib functions, components, pages, and deployment.

---

## Step by Step Tasks

### 1. Project Initialization
- **Task ID:** story-1-1
- **Depends On:** none
- **Assigned To:** builder
- Initialize Next.js 14 project, install packages, configure Tailwind dark mode, set up fonts, create `.env.local`

### 2. Finnhub API Client
- **Task ID:** story-1-2
- **Depends On:** task 1
- Create `lib/finnhub.ts` with `getCandles` and `getNews` functions, 1-hour cache, server-side key usage

### 3. TypeScript Types Foundation
- **Task ID:** story-1-3
- **Depends On:** task 2
- Define all 5 interfaces in `types/index.ts`, no `any` types allowed

### 4. Stock Price API Route
- **Task ID:** story-2-1
- **Depends On:** task 3
- Create `app/api/stock/[ticker]/route.ts`, 1 year of OHLCV data, 404 for invalid tickers

### 5. News API Route
- **Task ID:** story-3-1
- **Depends On:** task 3
- **Parallel:** Can run alongside task 4
- Create `app/api/news/[ticker]/route.ts`, YYYY-MM-DD date format, empty array on no news

### 6. Landing Page (scaffolding)
- **Task ID:** story-4-1-scaffold
- **Depends On:** task 3
- **Parallel:** Can run alongside tasks 4 and 5
- Create `app/page.tsx` with layout, app name, tagline, placeholder for SearchBar, ticker chips

### 7. Event Detection Algorithm
- **Task ID:** story-2-2
- **Depends On:** task 4
- Implement `lib/detectEvents.ts`, unit test with mock dataset

### 8. News Correlation Algorithm
- **Task ID:** story-3-2
- **Depends On:** tasks 5, 7
- Implement `lib/correlateNews.ts`, unit test with multiple/no match/overlap cases

### 9. Interactive Price Chart Component
- **Task ID:** story-2-3
- **Depends On:** task 7
- Create `components/StoryChart.tsx`, lightweight-charts dark theme, responsive heights

### 10. Event Markers on Chart
- **Task ID:** story-2-4
- **Depends On:** task 9
- Add marker overlays to `StoryChart.tsx`, scroll-to-timeline on click

### 11. NewsCard Component
- **Task ID:** story-3-3
- **Depends On:** task 8
- Create `components/NewsCard.tsx`, design system styles, 2-line headline clamp

### 12. Story Timeline Component
- **Task ID:** story-3-4
- **Depends On:** tasks 10, 11
- Create `components/Timeline.tsx`, event IDs for scroll targeting, no-news fallback

### 13. SearchBar Component
- **Task ID:** story-4-2
- **Depends On:** task 6
- Create `components/ui/SearchBar.tsx`, uppercase normalize, autoFocus prop, Enter/button navigation

### 14. Story Page Layout
- **Task ID:** story-4-3
- **Depends On:** tasks 12, 13
- Create `app/[ticker]/page.tsx`, `loading.tsx`, `not-found.tsx`; parallel fetch; generateMetadata stub

### 15. Shareable URLs & Open Graph
- **Task ID:** story-4-4
- **Depends On:** task 14
- Complete `generateMetadata` in story page, add og-default.png, verify social preview tags

### 16. Error States
- **Task ID:** story-5-1
- **Depends On:** task 14
- **Parallel:** Can run alongside tasks 17, 18
- Implement `error.tsx`, quiet-year inline message, consistent error UI with SearchBar

### 17. Loading Skeletons
- **Task ID:** story-5-2
- **Depends On:** task 14
- **Parallel:** Can run alongside tasks 16, 18
- Create `components/ui/Skeleton.tsx`, complete `loading.tsx` with chart + timeline skeletons

### 18. Mobile Responsiveness Audit
- **Task ID:** story-5-3
- **Depends On:** task 14
- **Parallel:** Can run alongside tasks 16, 17
- Audit at 375px, fix overflow/tap target/layout issues

### 19. Production Deploy
- **Task ID:** story-5-4
- **Depends On:** tasks 15, 16, 17, 18
- Clean build, push to GitHub, connect Vercel, add env var, deploy, smoke test

---

## Validation Commands

```bash
# Development
npm run dev

# Type check
npm run build   # must pass with zero TS errors

# Lint
npm run lint    # must pass with zero ESLint errors

# Manual smoke test (production)
# 1. Navigate to /AAPL
# 2. Confirm chart loads with price line
# 3. Confirm colored event markers visible on chart
# 4. Confirm timeline shows events with news cards
# 5. Confirm clicking a chart marker scrolls to timeline item
# 6. Navigate to /INVALIDXYZ — confirm 404 error page
# 7. Test on 375px viewport (Chrome DevTools mobile emulation)
```

---

## Notes

- **Solo dev project**: All tasks assigned to single `builder` agent. Parallel tasks should be executed sequentially by the same agent in priority order.
- **Dark mode only**: App is dark-mode only for MVP. No light mode toggle needed.
- **No database**: All data is fetched on-demand and cached by Next.js fetch cache. No setup needed.
- **Finnhub free tier**: Get API key at finnhub.io — free registration, no credit card required.
- **lightweight-charts v4**: Use `createChart`, `LineSeries`. Markers are custom HTML overlays (not the built-in `setMarkers` which renders differently). Use `timeToCoordinate` + `priceToCoordinate` APIs.

---

## Checklist Summary

### Phase 1: Core Infrastructure (E1) ⬜
- [ ] Project initialized and running locally
- [ ] Finnhub API client with 1-hour cache
- [ ] All TypeScript interfaces defined, no `any`

### Phase 2: Price Data & Chart (E2) ⬜
- [ ] Stock price API route working
- [ ] Event detection algorithm with unit tests
- [ ] Interactive chart renders with dark theme
- [ ] Event markers on chart with scroll-to-timeline

### Phase 3: News Correlation (E3) ⬜
- [ ] News API route working
- [ ] News correlation algorithm with unit tests
- [ ] NewsCard component styled per design system
- [ ] Timeline component with event IDs and no-news fallback

### Phase 4: Search, Landing & Sharing (E4) ⬜
- [ ] Landing page with search + ticker chips
- [ ] SearchBar component with autoFocus support
- [ ] Story page fetches + renders all data
- [ ] Open Graph meta tags set dynamically

### Phase 5: Polish & Deploy (E5) ⬜
- [ ] All error states implemented
- [ ] Loading skeletons match page layout
- [ ] Mobile audit passed at 375px
- [ ] Production deploy on Vercel, smoke test passed
