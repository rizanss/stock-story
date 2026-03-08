import type { PriceEvent, NewsItem, EnrichedEvent } from '@/types'

/**
 * Match news articles to their corresponding price events by date proximity.
 *
 * @param events     - Array of detected price events
 * @param news       - Array of news items to correlate
 * @param windowDays - Days on each side of the event to consider (default: 3)
 * @returns EnrichedEvent[] — each event with up to 3 related news items
 */
export function correlateNews(
  events: PriceEvent[],
  news: NewsItem[],
  windowDays = 3,
): EnrichedEvent[] {
  const windowMs = windowDays * 24 * 60 * 60 * 1000

  return events.map((event) => {
    const eventMs = event.timestamp * 1000

    const relatedNews = news
      .filter((n) => {
        const newsMs = n.datetime * 1000
        return newsMs >= eventMs - windowMs && newsMs <= eventMs + windowMs
      })
      .sort(
        (a, b) =>
          Math.abs(a.datetime * 1000 - eventMs) -
          Math.abs(b.datetime * 1000 - eventMs),
      )
      .slice(0, 3)

    return { ...event, relatedNews }
  })
}
