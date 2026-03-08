# Stock Story — Product Requirements Document

**Product Name:** Stock Story
**Tagline:** Every chart has a story.
**Version:** 1.0 MVP
**Date:** 2026-03-06
**Status:** Draft
**Author:** Riza (Solo Dev)

---

## 1. Problem Statement

Retail investors face cognitive overload when analyzing stock performance. They open a chart, see price movements, but lack context for *why* those movements happened. The current workflow is fragmented: open chart tool, notice a spike, open new tab, search news, read 3 articles, try to connect the dots — all manually.

This is slow, inefficient, and breaks the analytical flow. Most retail investors give up on understanding *why* and just react to *what*.

## 2. Solution

Stock Story transforms stock charts from cold data visualizations into interactive narratives. Users search any global stock ticker and receive a timeline that correlates significant price movements with the news events that drove them — presented as a readable story, not just lines and numbers.

The core insight: **the chart is not the story. The chart is the plot. The news is the narrative.**

## 3. Target Users

**Primary — Curious Retail Investor**
- Beginner to intermediate investor
- Wants to understand market context, not just price data
- Frustrated by having to cross-reference multiple tools
- Values clarity and simplicity over advanced features

**Secondary — Experienced Trader / Researcher**
- Uses the app for faster research validation
- Already knows the story, uses Stock Story to confirm or discover gaps
- Likely to share stories with others in their network

## 4. User Goals

| User Goal | How Stock Story Addresses It |
|-----------|------------------------------|
| Understand why a stock moved | Price events annotated with correlated news |
| Learn about a company's history | 1-year narrative timeline |
| Share insights with others | Shareable URL, no login required |
| Quick research without tab-hopping | All data in one view |

## 5. MVP Scope

### In Scope
- Global stocks: NYSE and NASDAQ tickers
- 1 year historical data
- Daily price chart with interactive event markers
- Event detection: price movements >= +-3% in a single day
- News correlation: up to 3 news items per price event, within +-3 day window
- Shareable URLs: `/[TICKER]` accessible without authentication
- No login or account required
- English language interface and news
- Mobile responsive design

### Out of Scope (Post-MVP)
- User accounts, authentication, or portfolio tracking
- Watchlists or saved tickers
- Real-time or live price data
- Cryptocurrency or forex
- Indonesian language
- Technical indicators (RSI, MACD, Bollinger Bands, etc.)
- Export or download features
- Comments or social features
- Price alerts or notifications
- Sentiment scoring or NLP analysis
- Extended historical data beyond 1 year

## 6. Functional Requirements

### FR-001: Ticker Search
- User can type a stock ticker symbol (e.g., AAPL, TSLA, NVDA) in the search input
- Pressing Enter or clicking the search button navigates to `/[TICKER]`
- Ticker is normalized to uppercase before navigation
- Example tickers displayed on landing page as one-click shortcuts
- Invalid or unfound ticker displays a friendly error state

### FR-002: Price Chart
- Display 1 year of daily closing prices as a line chart
- Chart is interactive: hovering shows a crosshair with date and price
- Chart renders within 3 seconds of page load
- Y-axis shows price in USD
- X-axis shows monthly date labels

### FR-003: Event Detection
- Automatically detect price movements where |daily change| >= 3%
- Each detected movement is a "price event"
- Events visualized as circular markers (dots) overlaid on the chart
- Green markers for positive movements (spikes)
- Red markers for negative movements (drops)
- Marker size proportional to magnitude of movement (optional enhancement)

### FR-004: News Correlation
- For each price event, fetch news items published within a +-3 day window
- Display up to 3 news items per event, ordered by proximity to event date
- Each news item displays: headline, source name, publication date, and external link
- News items open in a new tab
- Events with no matching news show a "No news found for this event" label

### FR-005: Story Timeline
- Below the chart, display a vertical timeline of all detected price events
- Each timeline item shows: date, closing price, percentage change, direction badge
- Each timeline item expands to show correlated news cards
- Clicking an event marker on the chart scrolls to the corresponding timeline item
- Timeline is sorted chronologically (oldest to newest)

### FR-006: Shareable URLs
- Each stock story accessible at `/{TICKER}` (e.g., /AAPL, /TSLA)
- Page fully accessible without any login or authentication
- Open Graph meta tags populated for social sharing:
  - Title: "[TICKER] Story — Stock Story"
  - Description: "See the news behind [Company Name]'s price movements over the past year."
- URL shareable via messaging apps, social media, email

### FR-007: Error States
- Invalid or unknown ticker: "We couldn't find [TICKER]. Try AAPL, TSLA, or NVDA."
- API error or timeout: "Something went wrong loading this story. Please try again."
- No events detected in date range: "Quiet year — no major price movements detected."
- All error states include navigation back to home or a search input to try again

## 7. Non-Functional Requirements

| Requirement | Target |
|-------------|--------|
| Initial page load (LCP) | < 3 seconds |
| Chart render time | < 500ms after data received |
| Mobile breakpoint | Works on screens 375px and wider |
| API key security | Keys stored server-side only, never exposed to client |
| Data freshness | Cached for 1 hour (price data changes at market close) |
| Accessibility | Semantic HTML, keyboard-navigable search |

## 8. Success Metrics (MVP)

- User reaches "wow moment" (sees first annotated event) within 10 seconds of landing
- Shareable URL works for any valid NYSE/NASDAQ ticker without login
- Chart and timeline load within 3 seconds on average connection
- Core flow works on mobile (375px screen)
- Zero API keys exposed in client-side code

## 9. Future Considerations (Post-MVP Backlog)

- **Sentiment scoring**: Color-code news by positive/negative sentiment using NLP
- **Comparison mode**: Overlay two tickers on the same timeline
- **Extended history**: 5-year or all-time historical view (requires paid API plan)
- **Export**: Download timeline as PNG or PDF
- **Watchlist**: Save favorite tickers (requires auth)
- **Indonesian language**: Localize UI and include Bahasa Indonesia news sources
- **IDX support**: Indonesian stock exchange tickers
- **Earnings annotations**: Auto-mark earnings dates as a separate event type
- **Macro overlays**: Overlay Fed rate decisions, CPI announcements as global events
