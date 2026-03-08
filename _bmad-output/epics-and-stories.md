# Stock Story — Epics & User Stories

**Version:** 1.0
**Date:** 2026-03-06
**Status:** Ready for Development
**Product:** Stock Story MVP

---

## Epic Overview

| Epic | Name | Priority | Est. Effort |
|------|------|----------|-------------|
| E1 | Core Infrastructure | P0 | 1-2 days |
| E2 | Price Data & Chart | P0 | 2-3 days |
| E3 | News Correlation — The Story Layer | P0 | 2-3 days |
| E4 | Search, Landing & Sharing | P0 | 1-2 days |
| E5 | Polish, Error States & Deploy | P1 | 1-2 days |

**Total estimated MVP:** 7-12 days (solo dev)

---

## E1 — Core Infrastructure

> Setup Next.js project, configure tooling, establish base architecture, and verify Finnhub API connectivity.

---

### Story 1.1 — Project Initialization

**As a** developer
**I want** a working Next.js 14 project with TypeScript and Tailwind configured
**So that** I have a solid, consistent foundation to build the application on

**Acceptance Criteria:**
- [ ] Next.js 14 App Router project created via `create-next-app`
- [ ] TypeScript configured with strict mode enabled
- [ ] Tailwind CSS installed and working with a base config
- [ ] `lightweight-charts` package installed
- [ ] `.env.local` file created with `FINNHUB_API_KEY` placeholder
- [ ] Project runs locally with `npm run dev` on port 3000
- [ ] Project deploys to Vercel without build errors (initial empty deploy)

**Notes:** Use `npx create-next-app@latest --typescript --tailwind --app --no-src-dir`

---

### Story 1.2 — Finnhub API Client

**As a** developer
**I want** a typed Finnhub API client module
**So that** all Finnhub API calls are centralized, typed, and cached consistently

**Acceptance Criteria:**
- [ ] `lib/finnhub.ts` exports `getCandles(ticker, from, to)` function
- [ ] `lib/finnhub.ts` exports `getNews(ticker, from, to)` function
- [ ] Both functions use Next.js `fetch()` with `{ next: { revalidate: 3600 } }`
- [ ] Return types defined with TypeScript interfaces in `types/index.ts`
- [ ] API key read from `process.env.FINNHUB_API_KEY` (server-side only)
- [ ] Functions throw typed errors on non-200 responses
- [ ] Manual test: calling `getCandles('AAPL', ...)` returns valid price data

---

### Story 1.3 — TypeScript Types Foundation

**As a** developer
**I want** all shared data types defined in a central types file
**So that** all components and functions have consistent type contracts

**Acceptance Criteria:**
- [ ] `types/index.ts` defines `FinnhubCandles` (raw API response shape)
- [ ] `types/index.ts` defines `FinnhubNewsItem` (raw API news item shape)
- [ ] `types/index.ts` defines `PriceEvent` (detected price movement)
- [ ] `types/index.ts` defines `EnrichedEvent` (PriceEvent + relatedNews[])
- [ ] `types/index.ts` defines `NewsItem` (normalized news item)
- [ ] No `any` types used anywhere in the codebase

---

## E2 — Price Data & Chart

> Fetch and display 1 year of daily price data as an interactive line chart with event markers.

---

### Story 2.1 — Stock Price API Route

**As a** developer
**I want** an API route that proxies Finnhub price data
**So that** the frontend can fetch price data without exposing the API key

**Acceptance Criteria:**
- [ ] `GET /api/stock/[ticker]` returns 1 year of daily OHLCV candle data
- [ ] Route calculates `from` as (today - 365 days) in Unix timestamp
- [ ] Route calculates `to` as today in Unix timestamp
- [ ] Response shape matches `StockApiResponse` type
- [ ] Invalid ticker or Finnhub error returns HTTP 404 with `{ error: string }`
- [ ] Finnhub response with `s: "no_data"` returns HTTP 404
- [ ] API key is never included in the response body
- [ ] Test: `curl /api/stock/AAPL` returns valid data
- [ ] Test: `curl /api/stock/INVALIDXYZ` returns 404

---

### Story 2.2 — Event Detection Algorithm

**As a** developer
**I want** a function that identifies significant price movements from candle data
**So that** the app can pinpoint the moments worth annotating with news

**Acceptance Criteria:**
- [ ] `lib/detectEvents.ts` exports `detectEvents(closes, timestamps, threshold?)`
- [ ] Default threshold is `0.03` (3%)
- [ ] Returns array of `PriceEvent` objects for each day where `|change| >= threshold`
- [ ] `change` field is percentage (e.g., `-4.23` not `-0.0423`)
- [ ] `direction` is `'spike'` for positive, `'drop'` for negative
- [ ] Correctly handles edge cases: empty arrays, single data point, NaN values
- [ ] Unit tested with a known dataset (e.g., mock data with known spikes)

---

### Story 2.3 — Interactive Price Chart Component

**As a** user
**I want** to see an interactive line chart of a stock's price history
**So that** I can visually understand the stock's performance over the past year

**Acceptance Criteria:**
- [ ] `StoryChart` is a Client Component using `lightweight-charts`
- [ ] Renders 1 year of daily closing prices as a line series
- [ ] Hovering shows a crosshair with date and price tooltip
- [ ] Chart fills the full width of its container
- [ ] Chart height is fixed (e.g., 300px on mobile, 400px on desktop)
- [ ] Chart background matches the app's color scheme (dark or light)
- [ ] Chart renders without errors on mobile (375px width)
- [ ] Loading skeleton shown while data is being fetched

---

### Story 2.4 — Event Markers on Chart

**As a** user
**I want** to see colored dots on the chart at significant price movements
**So that** I can immediately identify which moments are worth investigating

**Acceptance Criteria:**
- [ ] Green circular markers rendered on chart at spike events
- [ ] Red circular markers rendered on chart at drop events
- [ ] Markers positioned at the correct date and price coordinates
- [ ] Clicking/tapping a marker scrolls the page to the corresponding timeline item
- [ ] Markers visible on both desktop and mobile
- [ ] Markers do not obscure the price line readability

---

## E3 — News Correlation — The Story Layer

> Fetch company news, match news items to price events, and render the narrative timeline.

---

### Story 3.1 — News API Route

**As a** developer
**I want** an API route that proxies Finnhub company news
**So that** the frontend can fetch news without exposing the API key

**Acceptance Criteria:**
- [ ] `GET /api/news/[ticker]` returns news articles for the past 1 year
- [ ] `from` and `to` date params calculated as `YYYY-MM-DD` strings (Finnhub format)
- [ ] Response shape matches `NewsApiResponse` type
- [ ] Empty news array returned (not error) if no news found for ticker
- [ ] API errors return HTTP 500 with `{ error: string }`
- [ ] API key never exposed in response
- [ ] Test: `curl /api/news/AAPL` returns array of news items

---

### Story 3.2 — News Correlation Algorithm

**As a** developer
**I want** a function that matches news items to their corresponding price events
**So that** each price event is enriched with contextually relevant news

**Acceptance Criteria:**
- [ ] `lib/correlateNews.ts` exports `correlateNews(events, news, windowDays?)`
- [ ] Default window is `3` days
- [ ] Returns `EnrichedEvent[]` — each event has a `relatedNews` array
- [ ] News items within `+-windowDays` of event date are considered related
- [ ] Related news sorted by proximity to event date (closest first)
- [ ] Maximum 3 news items per event
- [ ] Events with no matching news return `relatedNews: []` (not omitted)
- [ ] Unit tested with mock data covering: multiple matches, no match, overlap cases

---

### Story 3.3 — NewsCard Component

**As a** user
**I want** to see news cards associated with each price event
**So that** I can quickly read the context behind a price movement

**Acceptance Criteria:**
- [ ] `NewsCard` component renders: headline, source name, formatted date
- [ ] Headline links to original article (opens in new tab, `rel="noopener noreferrer"`)
- [ ] Headline is truncated at 2 lines with ellipsis if too long
- [ ] Source name displayed in muted/secondary text style
- [ ] Date formatted as human-readable (e.g., "Aug 5, 2024")
- [ ] Card has appropriate hover state for interactivity affordance
- [ ] No broken layout if headline or source is unusually long

---

### Story 3.4 — Story Timeline Component

**As a** user
**I want** to see a chronological timeline of price events with their news below the chart
**So that** I can read the stock's story from beginning to end

**Acceptance Criteria:**
- [ ] `Timeline` renders all `EnrichedEvent[]` in chronological order
- [ ] Each timeline item shows: date, closing price (formatted as USD), percentage change badge
- [ ] Change badge is green for spikes, red for drops
- [ ] Each timeline item shows its `relatedNews` as `NewsCard` components
- [ ] If `relatedNews` is empty, shows "No news found for this event." label
- [ ] Timeline is scrollable on long content
- [ ] Clicking a chart marker highlights (or scrolls to) the corresponding timeline item
- [ ] Timeline works on mobile (single column, full width)

---

## E4 — Search, Landing & Sharing

> Build the entry point (landing page), shareable URL structure, and Open Graph metadata.

---

### Story 4.1 — Landing Page

**As a** user
**I want** a clear landing page that immediately communicates the app's value
**So that** I know what to do and want to explore it

**Acceptance Criteria:**
- [ ] Page shows app name "Stock Story" prominently
- [ ] Tagline "Every chart has a story." displayed below app name
- [ ] `SearchBar` component centered on page
- [ ] Example tickers (AAPL, TSLA, NVDA, MSFT) shown as clickable chips
- [ ] Clicking a chip navigates directly to `/[TICKER]`
- [ ] Page is mobile responsive (works at 375px)
- [ ] Page looks intentional and polished (not just a blank white page with an input)

---

### Story 4.2 — SearchBar Component

**As a** user
**I want** a search input where I can type a stock ticker and navigate to its story
**So that** I can quickly access any stock I'm interested in

**Acceptance Criteria:**
- [ ] `SearchBar` renders a text input and submit button (or Enter key)
- [ ] Input accepts any string, normalizes to uppercase on submit
- [ ] Pressing Enter triggers navigation to `/[ticker]`
- [ ] Clicking search button triggers navigation to `/[ticker]`
- [ ] Empty input does not trigger navigation
- [ ] Input has clear placeholder text: "Enter a ticker (e.g. AAPL)"
- [ ] Search bar appears on both the landing page and the story page header
- [ ] Input is focused automatically on landing page load

---

### Story 4.3 — Story Page Layout

**As a** user
**I want** a well-organized story page that shows the chart and timeline together
**So that** I can see the full narrative in one cohesive view

**Acceptance Criteria:**
- [ ] `app/[ticker]/page.tsx` is a Server Component that fetches all data
- [ ] Page renders: header with ticker + company name, `StoryChart`, `Timeline`
- [ ] Company name fetched from Finnhub `/stock/profile2` or displayed as just ticker if unavailable
- [ ] Page has a back/home navigation link
- [ ] Search bar available on page to navigate to another ticker
- [ ] `loading.tsx` shows skeleton layout while server fetches data
- [ ] `not-found.tsx` renders for unknown tickers

---

### Story 4.4 — Shareable URLs & Open Graph

**As a** user
**I want** each story page to be shareable via URL with proper social media previews
**So that** I can share a stock's story with others and it looks good when shared

**Acceptance Criteria:**
- [ ] URL pattern `/[TICKER]` works without authentication
- [ ] `generateMetadata` in `app/[ticker]/page.tsx` sets dynamic `<title>` and `<meta>` tags
- [ ] `og:title` = "[TICKER] Story — Stock Story"
- [ ] `og:description` = "See the news behind [TICKER]'s price movements over the past year."
- [ ] `og:url` set to canonical URL
- [ ] `twitter:card` set to `summary`
- [ ] Verified: pasting URL in iMessage, WhatsApp, or Twitter shows a preview (manual test)

---

## E5 — Polish, Error States & Deploy

> Handle all error cases gracefully, add final polish, and ship to production.

---

### Story 5.1 — Error States

**As a** user
**I want** clear, helpful messages when something goes wrong
**So that** I'm never left staring at a broken or empty screen

**Acceptance Criteria:**
- [ ] Invalid ticker (API returns no data): renders `not-found.tsx` with friendly message and example tickers
- [ ] API fetch failure (network/server error): renders error UI with "Try again" button
- [ ] No events detected (no +-3% movement in 1 year): shows "Quiet year" message with chart still visible
- [ ] No news for an event: shows "No news found for this event." inline in timeline item
- [ ] All error states include a way to search for a different ticker
- [ ] Error UI is styled consistently with the rest of the app (not a raw Next.js error page)

---

### Story 5.2 — Loading Skeletons

**As a** user
**I want** placeholder content while the page loads
**So that** the app feels fast and responsive even before data arrives

**Acceptance Criteria:**
- [ ] `app/[ticker]/loading.tsx` exports a skeleton layout
- [ ] Skeleton includes: a chart placeholder rectangle and 3-4 timeline item placeholders
- [ ] Skeleton uses animated shimmer effect (via Tailwind `animate-pulse`)
- [ ] Skeleton layout matches the actual page layout (no jarring shift on load)

---

### Story 5.3 — Mobile Responsiveness Audit

**As a** user on a mobile device
**I want** the full app to work on my phone
**So that** I can check stock stories on the go

**Acceptance Criteria:**
- [ ] Landing page usable on 375px viewport (iPhone SE)
- [ ] Chart scales correctly to mobile width
- [ ] Timeline items readable on mobile (no horizontal overflow)
- [ ] News cards readable and tappable on mobile
- [ ] All tap targets at least 44px in height (accessibility)
- [ ] No horizontal scrollbar on any page

---

### Story 5.4 — Production Deploy & Environment Config

**As a** developer
**I want** the app deployed to Vercel with all environment variables configured
**So that** the application is publicly accessible and fully functional in production

**Acceptance Criteria:**
- [ ] GitHub repository created and code pushed
- [ ] Vercel project connected to GitHub repository
- [ ] `FINNHUB_API_KEY` added to Vercel environment variables (production)
- [ ] Production build completes without TypeScript or ESLint errors
- [ ] App accessible at Vercel-provided URL
- [ ] Manual smoke test: search AAPL → chart loads → events visible → news cards populated
- [ ] `.env.local` is in `.gitignore` and not committed

---

## Story Dependencies Map

```
1.1 (Project Setup)
 └── 1.2 (Finnhub Client)
      └── 1.3 (Types)
           ├── 2.1 (Stock API Route)
           │    └── 2.2 (Event Detection)
           │         └── 2.3 (Chart Component)
           │              └── 2.4 (Event Markers)
           │
           └── 3.1 (News API Route)
                └── 3.2 (Correlation Algorithm)
                     ├── 3.3 (NewsCard)
                     └── 3.4 (Timeline)

4.1 (Landing Page)
 └── 4.2 (SearchBar)
      └── 4.3 (Story Page Layout) ← depends on 2.4 + 3.4
           └── 4.4 (Shareable URLs)

5.1 + 5.2 + 5.3 (Polish) ← can run in parallel after 4.3
5.4 (Deploy) ← final, depends on all above
```
