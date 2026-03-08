# Stock Story — UX Design & Frontend Specification

**Version:** 1.0
**Date:** 2026-03-06
**Status:** Approved for MVP
**Author:** Sally (via BMAD Party Mode)

---

## 1. Design Philosophy

Stock Story is not a dashboard. It is a reading experience.

The entire UX is built around one mental model: **reading a story**. The user is a reader, the stock is the protagonist, and the price events are the plot points. News items are the narrative context that make the story meaningful.

This means:
- **Flow over density**: information reveals itself as you scroll, not all at once
- **Context over data**: every number is accompanied by human meaning
- **Calm confidence**: clean, readable, trustworthy — not flashy or overwhelming
- **Zero friction**: search, see, understand. No login walls, no onboarding.

---

## 2. Design System

### 2.1 Color Palette

```
Background (Dark Theme)
  Base:         #0F1117    -- near-black, easy on eyes for data-heavy content
  Surface:      #1A1D27    -- card and panel backgrounds
  Border:       #2A2D3A    -- subtle separators

Text
  Primary:      #EAEAEA    -- main readable text
  Secondary:    #8B8FA8    -- labels, metadata, muted content
  Accent:       #A0A9C4    -- interactive secondary elements

Brand
  Primary:      #6C8EF5    -- blue, primary CTAs, links
  Primary Hover:#5A7BF0    -- hover state

Semantic
  Spike:        #22C55E    -- green-500, price increase
  Spike Muted:  #166534    -- dark green, badge background
  Drop:         #EF4444    -- red-500, price decrease
  Drop Muted:   #7F1D1D    -- dark red, badge background

Chart
  Line:         #6C8EF5    -- matches brand primary
  Grid:         #1E2130    -- very subtle grid lines
  Crosshair:    #4B5563    -- muted crosshair color
```

### 2.2 Typography

```
Font Family:
  Primary:   'Inter', system-ui, sans-serif   -- UI text, body
  Mono:      'JetBrains Mono', monospace       -- prices, tickers, percentages

Scale (Tailwind classes):
  Display:   text-4xl font-bold     -- App title on landing
  H1:        text-2xl font-semibold -- Company name on story page
  H2:        text-lg font-semibold  -- Section headers
  Body:      text-sm               -- News headlines, body text
  Caption:   text-xs text-secondary -- Dates, source names, metadata
  Price:     text-base font-mono   -- All price/percentage values
```

### 2.3 Spacing & Layout

```
Container max-width:   1024px (centered on large screens)
Container padding:     px-4 (mobile), px-8 (tablet+)
Card border-radius:    rounded-xl (12px)
Card padding:          p-4 (mobile), p-5 (desktop)
Section gap:           space-y-6
Timeline item gap:     space-y-3
```

### 2.4 Elevation & Shadows

```
Card:      0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)
Focus ring: ring-2 ring-brand-primary ring-offset-2 ring-offset-base
```

---

## 3. Page Designs

### 3.1 Landing Page (`/`)

**Purpose:** Communicate value proposition, enable immediate action, zero friction.

**Layout:**
```
┌─────────────────────────────────────────────┐
│                                             │
│                                             │
│            Stock Story                      │  ← text-4xl font-bold
│       Every chart has a story.              │  ← text-lg text-secondary
│                                             │
│   ┌─────────────────────────────────────┐   │
│   │  Enter a ticker (e.g. AAPL)    [→]  │   │  ← SearchBar
│   └─────────────────────────────────────┘   │
│                                             │
│   Try:  [AAPL]  [TSLA]  [NVDA]  [MSFT]     │  ← Ticker chips
│                                             │
│                                             │
│   ─────────────────────────────────────    │
│                                             │
│   What is Stock Story?                      │  ← Brief explainer (optional)
│   Search any stock. See what moved it.      │
│   Price events + news — all in one place.   │
│                                             │
└─────────────────────────────────────────────┘
```

**Behavior:**
- Page centered vertically in viewport on desktop
- Search input auto-focused on load
- Ticker chips are pill-shaped buttons, clicking navigates to `/[ticker]`
- Enter key in search input navigates to `/[TICKER]` (uppercased)
- No footer on landing page in MVP

---

### 3.2 Story Page (`/[TICKER]`)

**Purpose:** Present the full price narrative for one stock — chart + annotated events.

**Layout (Desktop, > 768px):**
```
┌─────────────────────────────────────────────────────────────┐
│  ← Home    Stock Story                   [AAPL      → ]     │  ← Nav bar
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Apple Inc.        AAPL        NASDAQ                       │  ← Stock header
│  $178.20           +0.4%       Last updated: Mar 6, 2026    │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                                                       │  │
│  │          [  I N T E R A C T I V E   C H A R T  ]    │  │  ← lightweight-charts
│  │                                                       │  │    height: 380px
│  │  ●                    ●         ●                    │  │  ← event markers
│  │────────────────────────────────────────────────────── │  │
│  │  Apr    May    Jun    Jul    Aug    Sep    Oct    ...  │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
│  12 price events detected  •  Threshold: ±3%               │  ← event summary
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  The Story                                                  │  ← H2 section header
│                                                             │
│  [Timeline Component — see section 4.2]                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Layout (Mobile, < 768px):**
- Nav bar: home icon left, search bar compressed right
- Stock header: stacked (name, ticker on one line; price on next)
- Chart: height 260px, full width
- Timeline: full width, single column

---

### 3.3 Error / Not Found Page

**Purpose:** Friendly dead-end that redirects users back to productivity.

```
┌─────────────────────────────────────────────┐
│                                             │
│                                             │
│              ( _ _ )                        │  ← simple ASCII/emoji
│                                             │
│     We couldn't find "XYZABC"              │
│                                             │
│     This ticker doesn't exist or           │
│     has no data for the past year.          │
│                                             │
│   ┌─────────────────────────────────────┐   │
│   │  Try another ticker...          [→]  │   │  ← Search input (pre-focused)
│   └─────────────────────────────────────┘   │
│                                             │
│   Or try:  [AAPL]  [TSLA]  [NVDA]          │
│                                             │
└─────────────────────────────────────────────┘
```

---

## 4. Component Specifications

### 4.1 SearchBar

```
Visual:
  ┌──────────────────────────────────────────┐
  │ 🔍  Enter a ticker (e.g. AAPL)       [→] │
  └──────────────────────────────────────────┘

  Height:          48px
  Border:          1px solid border color
  Border-radius:   rounded-xl (12px)
  Background:      Surface color
  Input padding:   pl-10 pr-3 py-2
  Search icon:     left side, text-secondary
  Button:          right side, icon-only arrow, bg-brand-primary
  Font:            text-sm, uppercase transform on value

States:
  Default:  border-border, bg-surface
  Focus:    border-brand-primary, ring-2 ring-brand-primary/30
  Hover:    border slightly brighter

Behavior:
  - Uppercases input on change
  - Enter or button click → router.push(`/${ticker}`)
  - Empty string → no action
  - Input auto-focused on landing page (not on story page)
```

---

### 4.2 Timeline

```
Visual structure:
  ┌──────────────────────────────────────────────────────┐
  │  The Story                                           │
  │  ─────────────────────────────────────────────────  │
  │                                                      │
  │  ● Jan 15, 2024                           +4.2%  ▲  │  ← Event header
  │    $180.25 → $187.83                                 │  ← Price detail
  │                                                      │
  │  ┌──────────────────────────────────────────────┐   │
  │  │ [NewsCard]                                   │   │
  │  └──────────────────────────────────────────────┘   │
  │  ┌──────────────────────────────────────────────┐   │
  │  │ [NewsCard]                                   │   │
  │  └──────────────────────────────────────────────┘   │
  │                                                      │
  │  ──────────────────────────────────────────────────  │  ← divider
  │                                                      │
  │  ● Feb 2, 2024                            -3.8%  ▼  │
  │    ...                                               │
  └──────────────────────────────────────────────────────┘

  Event dot:      12px circle, colored by direction (green/red)
  Event date:     text-sm text-secondary
  Change badge:   pill badge, green or red background, mono font
  Price detail:   text-xs text-secondary, mono font
  Divider:        1px border-border, my-4
```

---

### 4.3 NewsCard

```
Visual:
  ┌────────────────────────────────────────────────────┐
  │                                                    │
  │  Apple Reports Record Q1 Earnings, iPhone         │  ← headline (2 lines max)
  │  Sales Surge Past Expectations                    │
  │                                                    │
  │  Reuters  ·  Jan 15, 2024              [↗ Read]   │  ← meta + link
  │                                                    │
  └────────────────────────────────────────────────────┘

  Background:     Surface + 4% lighter (#1E2232)
  Border:         1px solid border color
  Border-radius:  rounded-lg (8px)
  Padding:        p-4
  Gap between cards: space-y-2

  Headline:
    font-size: text-sm
    font-weight: font-medium
    color: text-primary
    display: -webkit-box
    -webkit-line-clamp: 2
    overflow: hidden

  Source + date:
    font-size: text-xs
    color: text-secondary

  Read link:
    Opens in new tab
    text-brand-primary, hover:underline
    Icon: external link icon (heroicons, 12px)

States:
  Hover: border slightly brighter, subtle background lift
  The entire card is NOT a link — only the "Read" text/icon is
```

---

### 4.4 StoryChart (Chart Component)

```
Library:      lightweight-charts v4
Type:         LineSeries (not candlestick for MVP)
Theme:        Dark (matches app)

Configuration:
  layout: {
    background: { color: '#0F1117' },
    textColor: '#8B8FA8',
  }
  grid: {
    vertLines: { color: '#1E2130' },
    horzLines: { color: '#1E2130' },
  }
  crosshair: {
    mode: CrosshairMode.Normal,
  }
  rightPriceScale: {
    borderColor: '#2A2D3A',
  }
  timeScale: {
    borderColor: '#2A2D3A',
    timeVisible: true,
  }

Line series:
  color: '#6C8EF5'
  lineWidth: 2

Event Markers:
  Implemented as custom HTML overlays (absolute positioned divs)
  positioned using chart's timeToCoordinate() and priceToCoordinate()

  Marker element:
    width: 10px, height: 10px
    border-radius: 50%
    background: #22C55E (spike) | #EF4444 (drop)
    border: 2px solid white/20%
    cursor: pointer
    z-index: 10

  On click: document.getElementById(`event-${timestamp}`)?.scrollIntoView()
```

---

### 4.5 Skeleton Loader

```
Chart skeleton:
  ┌────────────────────────────────────────────────┐
  │  ████████████████████████████████████████████  │  ← animate-pulse bg-surface
  │  ████████████████████████████████████████████  │
  │  ...                                           │
  │  (380px height)                                │
  └────────────────────────────────────────────────┘

Timeline skeleton (repeat 3x):
  ┌────────────────────────────────────────────────┐
  │  ● ████████████           ████                 │  ← date + badge
  │                                                │
  │  ┌──────────────────────────────────────────┐  │
  │  │  █████████████████████████████████████   │  │  ← news card
  │  │  ██████████████                          │  │
  │  │  ████████  ·  ██████████                 │  │
  │  └──────────────────────────────────────────┘  │
  └────────────────────────────────────────────────┘

Tailwind classes:
  bg-surface animate-pulse rounded-md
```

---

## 5. Interaction Patterns

### 5.1 Chart ↔ Timeline Sync

When user clicks an event marker on the chart:
1. The chart marker pulses briefly (scale animation, 200ms)
2. Page scrolls to the corresponding timeline item
3. Timeline item highlights briefly (background flash, 500ms fade)

Implementation approach:
```typescript
// Each timeline item has an id
<div id={`event-${event.timestamp}`}>

// Chart marker click handler
marker.addEventListener('click', () => {
  document.getElementById(`event-${event.timestamp}`)
    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
})
```

### 5.2 Hover States

All interactive elements have clear hover states:
- Buttons: background darkens, transition-colors duration-150
- Cards: border brightens, transform: translateY(-1px)
- Links: underline appears
- Chart markers: scale(1.3) on hover

### 5.3 Navigation Flow

```
Landing (/)
    ↓ type ticker + enter
Story (/AAPL)
    ↓ type new ticker in search bar
Story (/TSLA)
    ↓ click home / "← Stock Story"
Landing (/)
    ↓ search invalid ticker
Not Found → search again
```

---

## 6. Responsive Breakpoints

| Breakpoint | Width | Layout Changes |
|-----------|-------|----------------|
| Mobile | 375px - 767px | Full-width chart (260px height), stacked header, no company description |
| Tablet | 768px - 1023px | Full-width chart (320px height), expanded header |
| Desktop | 1024px+ | Centered container (1024px max), chart 380px height, wider news cards |

---

## 7. Accessibility

| Requirement | Implementation |
|-------------|----------------|
| Keyboard navigation | Search input focusable, ticker chips have tabIndex, Enter activates |
| Color contrast | All text/background combinations meet WCAG AA (4.5:1 minimum) |
| Screen reader | Semantic HTML (main, section, article, time elements) |
| Link labels | News card "Read" links include aria-label with headline |
| Chart | Chart wrapped in role="img" with aria-label describing content |
| Tap targets | All interactive elements minimum 44px height on mobile |

---

## 8. Motion & Animation

Minimal animation philosophy — motion serves purpose, never decoration.

| Element | Animation | Duration |
|---------|-----------|----------|
| Page transition | Fade in (opacity 0→1) | 200ms |
| Skeleton to content | Fade in content | 300ms |
| Chart marker hover | scale(1.3) | 150ms |
| Timeline highlight | background flash | 500ms |
| SearchBar focus | ring expansion | 150ms |
| Card hover | translateY(-1px) | 150ms |

All animations respect `prefers-reduced-motion: reduce`.

---

## 9. Empty & Edge Case States

| Scenario | UI Response |
|----------|-------------|
| Stock with no price events (stable year) | Chart shown, timeline shows "Quiet year — no major movements detected for [TICKER] in the past year." |
| Price event with no matching news | Timeline item shown, news area shows "No news found for this event." in muted text |
| API rate limit hit | Full-page error: "We're getting a lot of requests right now. Please try again in a moment." |
| Ticker with very long company name | Company name truncated with ellipsis at 1 line |
| Single-digit number of events (e.g., 1-2) | Normal display, no "only 2 events" messaging needed |

---

## 10. Implementation Notes for Solo Dev

- Use Tailwind CSS dark mode with `class` strategy, set `dark` class on `<html>` by default (app is dark-mode only in MVP)
- `lightweight-charts` must be rendered in a `useEffect` (client-side DOM manipulation) — use `'use client'` directive
- For chart markers, use the `ISeriesApi.createPriceLine()` or custom `markers` API in lightweight-charts v4
- Inter font: use `next/font/google` for optimal loading
- JetBrains Mono: same approach, only load weights 400 and 500
- All icons: use `lucide-react` (lightweight, tree-shakeable)
