import type { FinnhubCandles, FinnhubNewsItem, CompanyProfile, PriceEvent } from '@/types'

const FINNHUB_BASE = 'https://finnhub.io/api/v1'

const DAY_S = 86400 // seconds per day

function getApiKey(): string {
  const key = process.env.FINNHUB_API_KEY
  if (!key) {
    throw new Error('FINNHUB_API_KEY environment variable is not set')
  }
  return key
}

export class FinnhubError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message)
    this.name = 'FinnhubError'
  }
}

/**
 * Fetch daily OHLCV candle data for a ticker over a date range.
 * @param ticker - Stock symbol, e.g. "AAPL"
 * @param from   - Unix timestamp (seconds) for range start
 * @param to     - Unix timestamp (seconds) for range end
 */
export async function getCandles(
  ticker: string,
  from: number,
  to: number,
): Promise<FinnhubCandles> {
  const key = getApiKey()
  const url = `${FINNHUB_BASE}/stock/candle?symbol=${encodeURIComponent(ticker)}&resolution=D&from=${from}&to=${to}&token=${key}`

  const res = await fetch(url, {
    next: { revalidate: 3600 },
  })

  if (!res.ok) {
    throw new FinnhubError(`Finnhub candle request failed`, res.status)
  }

  const data = (await res.json()) as FinnhubCandles

  if (data.s === 'no_data') {
    throw new FinnhubError(`No price data found for ticker: ${ticker}`, 404)
  }

  return data
}

/**
 * Fetch company news articles for a ticker over a date range.
 * @param ticker - Stock symbol, e.g. "AAPL"
 * @param from   - Date string YYYY-MM-DD
 * @param to     - Date string YYYY-MM-DD
 */
export async function getNews(
  ticker: string,
  from: string,
  to: string,
): Promise<FinnhubNewsItem[]> {
  const key = getApiKey()
  const url = `${FINNHUB_BASE}/company-news?symbol=${encodeURIComponent(ticker)}&from=${from}&to=${to}&token=${key}`

  const res = await fetch(url, {
    next: { revalidate: 3600 },
  })

  if (!res.ok) {
    throw new FinnhubError(`Finnhub news request failed`, res.status)
  }

  const data = await res.json() as FinnhubNewsItem[]

  // API returns null or non-array on some errors
  if (!Array.isArray(data)) {
    return []
  }

  return data
}

/**
 * Fetch news for a list of price events by making targeted 7-day window requests.
 *
 * Finnhub free tier caps responses at ~250 items and always returns the MOST RECENT
 * items within any date range. A 1-year request returns only the last ~7 days.
 * Fix: for each event, request a 7-day window (±3 days) so the cap covers
 * exactly those 7 days. Overlapping windows are merged to minimise API calls.
 * All requests are made in parallel and cached for 1 hour.
 */
export async function getNewsForEvents(
  ticker: string,
  events: PriceEvent[],
): Promise<FinnhubNewsItem[]> {
  if (events.length === 0) return []

  // Build ±3-day windows (in seconds) for each event, then merge overlapping ones
  const WINDOW = 3 * DAY_S
  const ranges: Array<{ from: number; to: number }> = events
    .map((e) => ({ from: e.timestamp - WINDOW, to: e.timestamp + WINDOW }))
    .sort((a, b) => a.from - b.from)

  const merged: Array<{ from: number; to: number }> = []
  for (const r of ranges) {
    const last = merged[merged.length - 1]
    if (last && r.from <= last.to + DAY_S) {
      // Extend the previous window rather than creating a new one
      last.to = Math.max(last.to, r.to)
    } else {
      merged.push({ ...r })
    }
  }

  // Fetch all windows in parallel
  const results = await Promise.allSettled(
    merged.map(({ from, to }) =>
      getNews(
        ticker,
        new Date(from * 1000).toISOString().split('T')[0],
        new Date(to * 1000).toISOString().split('T')[0],
      ),
    ),
  )

  // Collect and deduplicate by id (same article may appear in adjacent windows)
  const seen = new Set<number>()
  const allNews: FinnhubNewsItem[] = []
  for (const result of results) {
    if (result.status === 'fulfilled') {
      for (const item of result.value) {
        if (!seen.has(item.id)) {
          seen.add(item.id)
          allNews.push(item)
        }
      }
    }
  }

  return allNews
}

/**
 * Fetch company profile (name, exchange, etc.)
 * Returns null if unavailable — caller should handle gracefully.
 */
export async function getCompanyProfile(
  ticker: string,
): Promise<CompanyProfile | null> {
  const key = getApiKey()
  const url = `${FINNHUB_BASE}/stock/profile2?symbol=${encodeURIComponent(ticker)}&token=${key}`

  try {
    const res = await fetch(url, {
      next: { revalidate: 3600 },
    })

    if (!res.ok) return null

    const data = await res.json() as CompanyProfile

    // Finnhub returns empty object {} if ticker not found
    if (!data.name) return null

    return data
  } catch {
    return null
  }
}
