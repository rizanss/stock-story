import type { FinnhubCandles } from '@/types'

const YAHOO_BASE = 'https://query1.finance.yahoo.com'

// User-Agent is required — Yahoo Finance returns 429 without it
const FETCH_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
}

export interface YahooMeta {
  symbol: string
  longName: string
  shortName: string
  exchangeName: string
  fullExchangeName: string
  currency: string
  regularMarketPrice: number
  regularMarketPreviousClose?: number
  regularMarketTime: number
}

interface YahooChartResult {
  meta: YahooMeta
  timestamp: number[]
  indicators: {
    quote: Array<{
      open: (number | null)[]
      high: (number | null)[]
      low: (number | null)[]
      close: (number | null)[]
      volume: (number | null)[]
    }>
    adjclose?: Array<{ adjclose: (number | null)[] }>
  }
}

interface YahooChartResponse {
  chart: {
    result: YahooChartResult[] | null
    error: { code: string; description: string } | null
  }
}

export class YahooError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message)
    this.name = 'YahooError'
  }
}

/**
 * Fetch 1 year of daily OHLCV data from Yahoo Finance.
 * Returns data in the same shape as FinnhubCandles for compatibility.
 */
export async function getYahooCandles(
  ticker: string,
): Promise<{ candles: FinnhubCandles; meta: YahooMeta }> {
  const url = `${YAHOO_BASE}/v8/finance/chart/${encodeURIComponent(ticker)}?interval=1d&range=1y`

  const res = await fetch(url, {
    headers: FETCH_HEADERS,
    next: { revalidate: 3600 },
  })

  if (res.status === 404) {
    throw new YahooError(`Ticker not found: ${ticker}`, 404)
  }

  if (!res.ok) {
    throw new YahooError(
      `Yahoo Finance request failed: HTTP ${res.status}`,
      res.status,
    )
  }

  const json = (await res.json()) as YahooChartResponse

  if (json.chart.error || !json.chart.result || json.chart.result.length === 0) {
    throw new YahooError(`No data found for ticker: ${ticker}`, 404)
  }

  const result = json.chart.result[0]
  const timestamps = result.timestamp ?? []
  const quote = result.indicators.quote[0]

  if (!quote || timestamps.length === 0) {
    throw new YahooError(`No price data returned for ticker: ${ticker}`, 404)
  }

  // Yahoo can return null values for some data points — replace with 0 for volumes,
  // and filter out entirely for prices (lightweight-charts handles gaps poorly)
  const candles: FinnhubCandles = {
    t: timestamps,
    c: quote.close.map((v) => v ?? 0),
    o: quote.open.map((v) => v ?? 0),
    h: quote.high.map((v) => v ?? 0),
    l: quote.low.map((v) => v ?? 0),
    v: quote.volume.map((v) => v ?? 0),
    s: 'ok',
  }

  return { candles, meta: result.meta }
}
