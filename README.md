# 📈 Stock Story — Every Chart Has a Story.

![Next.js](https://img.shields.io/badge/Next.js-14-black.svg?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6.svg?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4.svg?logo=tailwindcss&logoColor=white)
![TradingView](https://img.shields.io/badge/Charts-TradingView_Lightweight-131722.svg?logo=tradingview)
![Finnhub](https://img.shields.io/badge/News_API-Finnhub.io-2962FF.svg)
![Yahoo Finance](https://img.shields.io/badge/Price_Data-Yahoo_Finance-7B1FA2.svg)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000.svg?logo=vercel)
![License](https://img.shields.io/badge/License-MIT-22C55E.svg)

*Watch the Demo Below!*

[Demo Video](https://github.com/user-attachments/assets/d5c9ad68-40a6-433e-9caf-a124534df309)

---

## ✨ Project Overview

**Stock Story** is a full-stack web application that transforms stock charts from cold data visualizations into **interactive narratives**. Search any NYSE/NASDAQ ticker and get a timeline that correlates significant price movements with the news events that drove them.

The core insight: **the chart is not the story — the chart is the plot. The news is the narrative.**

No login. No paywall. Just search, see, and understand.

---

## 🚀 Key Features

* **📊 Interactive Price Chart** — 1 year of daily closing prices rendered with TradingView's `lightweight-charts`, complete with crosshair hover tooltips, dark theme, and responsive sizing across all devices.

* **🔍 Automatic Event Detection** — Scans price history and flags significant movements (≥ ±3% daily change), marking them on the chart with **green dots** for spikes and **red dots** for drops.

* **📰 Smart News Correlation** — For each detected event, fetches company news within a ±3 day window and surfaces up to 3 most relevant articles, sorted by proximity to the event date.

* **📜 Signal Log Timeline** — A chronological feed below the chart showing every detected event with percentage change badges, price transitions, and linked news cards.

* **🔗 Chart ↔ Timeline Sync** — Click any event marker on the chart to smoothly scroll to its corresponding entry in the timeline below.

* **🌐 Shareable URLs** — Every stock story lives at `/{TICKER}` with dynamic Open Graph meta tags for rich social media previews when shared.

* **⚡ Server-Side Rendering** — All data fetching happens server-side via Next.js Server Components. Pages load with content already rendered — no client-side loading spinners for critical data.

* **🎨 Cyberpunk UI** — Dark theme with neon cyan accents, dot-grid backgrounds, corner bracket decorations, glow effects, and monospace typography for a sci-fi terminal aesthetic.

---

## 🏛️ Tech Stack & Architecture

```
User Searches Ticker ➔ Next.js Server Component ➔ Fetch Price Data (Yahoo Finance)
                                                  ➔ Detect ±3% Events
                                                  ➔ Fetch News per Event Window (Finnhub)
                                                  ➔ Correlate News to Events
                                                  ➔ Render Chart + Timeline ➔ Browser
```

| Layer | Technology | Purpose |
|-------|-----------|---------|
| 🧱 Framework | **Next.js 14** (App Router) | Full-stack SSR, API routes, file-based routing |
| 🔤 Language | **TypeScript 5.x** | Type safety across the entire codebase |
| 🎨 Styling | **Tailwind CSS 3.x** | Utility-first styling with custom dark theme |
| 📊 Charts | **lightweight-charts 4.x** | TradingView's OSS financial chart library |
| 💹 Price Data | **Yahoo Finance** (unofficial) | 1 year of daily OHLCV candle data |
| 📰 News Data | **Finnhub.io** REST API | Company news by ticker with date range filtering |
| 🎯 Icons | **lucide-react** | Lightweight, tree-shakeable icon set |
| 🚀 Deployment | **Vercel** | Zero-config Next.js hosting with global CDN |

---

## 📁 Project Structure

```
stock-story/
├── app/
│   ├── layout.tsx                  # Root layout: fonts, metadata, global styles
│   ├── page.tsx                    # Landing page with search bar & ticker chips
│   ├── globals.css                 # Dot grid, scanlines, glow effects, animations
│   ├── [ticker]/
│   │   ├── page.tsx                # Story page: fetches data, renders chart + timeline
│   │   ├── loading.tsx             # Skeleton loader during SSR
│   │   ├── not-found.tsx           # Friendly 404 for invalid tickers
│   │   └── error.tsx               # Error boundary with retry button
│   └── api/
│       ├── stock/[ticker]/route.ts # GET — proxied Yahoo Finance price data
│       └── news/[ticker]/route.ts  # GET — proxied Finnhub company news
├── components/
│   ├── StoryChart.tsx              # Client Component: chart + event marker overlays
│   ├── Timeline.tsx                # Event timeline with news cards
│   ├── NewsCard.tsx                # Single news article card
│   └── ui/
│       ├── SearchBar.tsx           # Ticker search input with SCAN button
│       └── Skeleton.tsx            # Animated loading placeholders
├── lib/
│   ├── yahoo.ts                    # Yahoo Finance API client
│   ├── finnhub.ts                  # Finnhub API client + targeted window fetching
│   ├── detectEvents.ts             # Price event detection algorithm (≥ ±3%)
│   ├── correlateNews.ts            # News-to-event matching algorithm (±3 day window)
│   └── utils.ts                    # Shared utility functions (cn, formatDate, formatUSD)
├── types/
│   └── index.ts                    # All shared TypeScript interfaces
├── tailwind.config.ts              # Custom cyberpunk color palette & animations
├── tsconfig.json
└── package.json
```

---

## ⚙️ Prerequisites

* **Node.js** ≥ 18.17.0
* **npm** (comes with Node.js)
* **Finnhub API Key** — free at [finnhub.io](https://finnhub.io/) (no credit card required)

---

## 🛠️ How to Run Locally

1. **Clone the repository:**

   ```bash
   git clone https://github.com/rizanss/stock-story.git
   cd stock-story
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Set up environment variables:**

   Create a `.env.local` file in the project root:

   ```bash
   FINNHUB_API_KEY=your_finnhub_api_key_here
   ```

4. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Build for production:**

   ```bash
   npm run build
   npm start
   ```

---

## 🎮 Usage

1. Open the app and type a stock ticker (e.g. `AAPL`, `TSLA`, `NVDA`) into the search bar.
2. Press **Enter** or click **SCAN** to navigate to the stock's story page.
3. The interactive chart displays 1 year of price history with colored event markers.
4. Scroll down to the **Signal Log** to read correlated news for each significant price movement.
5. Click any marker on the chart to jump directly to its timeline entry.
6. Share the URL (e.g. `yourdomain.com/AAPL`) — works without login and shows rich social previews.

---

## 🧠 Key Algorithms

**🔎 Event Detection** (`lib/detectEvents.ts`)
Scans daily closing prices and flags any day where the absolute percentage change from the previous close is ≥ 3%. Returns an array of `PriceEvent` objects with date, price, change percentage, and direction (spike/drop). Handles edge cases like NaN values and empty arrays gracefully.

**🔗 News Correlation** (`lib/correlateNews.ts`)
For each detected price event, filters news articles published within a ±3 day window, sorts them by proximity to the event date, and attaches the closest 3 articles. Events with no matching news return an empty array.

**⚡ Targeted News Fetching** (`lib/finnhub.ts`)
Instead of fetching a full year of news (which hits Finnhub's response cap of ~250 items), the app builds ±3 day windows around each event, merges overlapping windows, and fetches them all in parallel for efficient API usage with deduplication.

---

## 🚀 Deployment

Designed for one-click deployment to **Vercel**:

1. Push the repo to GitHub.
2. Import the project in [Vercel](https://vercel.com/).
3. Add `FINNHUB_API_KEY` to the environment variables in the Vercel dashboard.
4. Deploy — Vercel handles everything automatically.

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **Fork** the repository.
2. **Create a branch** for your feature or fix: `git checkout -b feat/your-feature`
3. **Commit** your changes with clear messages.
4. **Push** to your fork and open a **Pull Request** against `main`.

Please make sure `npm run build` passes without TypeScript or ESLint errors before submitting.

---

## 📬 Contact

* **Author:** Riza Nursyah
* **GitHub:** [rizanss](https://github.com/rizanss)
* **LinkedIn:** [Riza Nursyah](https://www.linkedin.com/in/riza-nursyah-31a6a7221/)

---

## 📄 License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2026 Riza Nursyah

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
