// Raw Finnhub candle response shape
export interface FinnhubCandles {
  c: number[]   // closing prices
  h: number[]   // high prices
  l: number[]   // low prices
  o: number[]   // opening prices
  t: number[]   // Unix timestamps (seconds)
  v: number[]   // volumes
  s: string     // status: "ok" | "no_data"
}

// Raw Finnhub news item shape
export interface FinnhubNewsItem {
  headline: string
  summary: string
  url: string
  datetime: number  // Unix timestamp (seconds)
  source: string
  id: number
  image: string
  category: string
  related: string
}

// Normalized internal news item
export interface NewsItem {
  headline: string
  summary: string
  url: string
  datetime: number  // Unix timestamp (seconds)
  source: string
}

// Detected price movement event
export interface PriceEvent {
  date: string        // ISO date: "2024-08-05"
  timestamp: number   // Unix timestamp (seconds)
  price: number       // Closing price on event day
  prevPrice: number   // Previous day closing price
  change: number      // Percentage change, e.g., -4.23 (not -0.0423)
  direction: 'spike' | 'drop'
}

// PriceEvent enriched with correlated news items
export interface EnrichedEvent extends PriceEvent {
  relatedNews: NewsItem[]
}

// API response shapes
export interface StockApiResponse {
  ticker: string
  candles: {
    closes: number[]
    timestamps: number[]
    highs: number[]
    lows: number[]
    opens: number[]
    volumes: number[]
  }
}

export interface NewsApiResponse {
  ticker: string
  news: NewsItem[]
}

// Finnhub company profile
export interface CompanyProfile {
  name: string
  ticker: string
  exchange: string
  logo: string
  weburl: string
  ipo: string
  currency: string
  country: string
  finnhubIndustry: string
}
