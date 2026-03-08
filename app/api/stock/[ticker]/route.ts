import { NextResponse } from 'next/server'
import { getYahooCandles, YahooError } from '@/lib/yahoo'
import type { StockApiResponse } from '@/types'

export async function GET(
  _request: Request,
  { params }: { params: { ticker: string } },
) {
  const ticker = params.ticker.toUpperCase()

  try {
    const { candles } = await getYahooCandles(ticker)

    const response: StockApiResponse = {
      ticker,
      candles: {
        closes: candles.c,
        timestamps: candles.t,
        highs: candles.h,
        lows: candles.l,
        opens: candles.o,
        volumes: candles.v,
      },
    }

    return NextResponse.json(response)
  } catch (err) {
    if (err instanceof YahooError && err.status === 404) {
      return NextResponse.json(
        { error: `No price data found for ticker: ${ticker}` },
        { status: 404 },
      )
    }

    console.error(`[/api/stock/${ticker}]`, err)
    return NextResponse.json(
      { error: 'Failed to fetch price data. Please try again.' },
      { status: 500 },
    )
  }
}
