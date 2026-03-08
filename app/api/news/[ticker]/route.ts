import { NextResponse } from 'next/server'
import { getNews, FinnhubError } from '@/lib/finnhub'
import type { NewsApiResponse, NewsItem } from '@/types'

function toDateString(date: Date): string {
  return date.toISOString().split('T')[0]
}

export async function GET(
  _request: Request,
  { params }: { params: { ticker: string } },
) {
  const ticker = params.ticker.toUpperCase()

  // Calculate 1 year range as YYYY-MM-DD strings (Finnhub company-news format)
  const toDate = new Date()
  const fromDate = new Date()
  fromDate.setFullYear(fromDate.getFullYear() - 1)

  const from = toDateString(fromDate)
  const to = toDateString(toDate)

  try {
    const rawNews = await getNews(ticker, from, to)

    // Normalize to internal NewsItem shape
    const news: NewsItem[] = rawNews.map((item) => ({
      headline: item.headline,
      summary: item.summary,
      url: item.url,
      datetime: item.datetime,
      source: item.source,
    }))

    const response: NewsApiResponse = { ticker, news }

    return NextResponse.json(response)
  } catch (err) {
    if (err instanceof FinnhubError) {
      console.error(`[/api/news/${ticker}]`, err)
      return NextResponse.json(
        { error: 'Failed to fetch news data. Please try again.' },
        { status: 500 },
      )
    }

    console.error(`[/api/news/${ticker}]`, err)
    return NextResponse.json(
      { error: 'Failed to fetch news data. Please try again.' },
      { status: 500 },
    )
  }
}
