import { correlateNews } from './correlateNews'
import type { PriceEvent, NewsItem } from '@/types'

const DAY = 86400 // seconds

function makeEvent(timestamp: number): PriceEvent {
  return {
    date: new Date(timestamp * 1000).toISOString().split('T')[0],
    timestamp,
    price: 100,
    prevPrice: 95,
    change: 5.26,
    direction: 'spike',
  }
}

function makeNews(datetime: number, headline = 'Test headline'): NewsItem {
  return {
    headline,
    summary: 'Summary text',
    url: 'https://example.com',
    datetime,
    source: 'Reuters',
  }
}

const BASE = 1700000000 // arbitrary base timestamp

describe('correlateNews', () => {
  it('returns empty relatedNews when no news provided', () => {
    const events = [makeEvent(BASE)]
    const result = correlateNews(events, [], 3)
    expect(result[0].relatedNews).toEqual([])
  })

  it('returns empty relatedNews when no news is within window', () => {
    const events = [makeEvent(BASE)]
    const news = [
      makeNews(BASE - 10 * DAY), // too early
      makeNews(BASE + 10 * DAY), // too late
    ]
    const result = correlateNews(events, news, 3)
    expect(result[0].relatedNews).toHaveLength(0)
  })

  it('includes news within +-windowDays', () => {
    const events = [makeEvent(BASE)]
    const news = [
      makeNews(BASE - 3 * DAY, 'Day -3'),  // exactly at window edge (included)
      makeNews(BASE - 1 * DAY, 'Day -1'),  // inside window
      makeNews(BASE, 'Same day'),            // same day
      makeNews(BASE + 2 * DAY, 'Day +2'),  // inside window
      makeNews(BASE + 3 * DAY, 'Day +3'),  // exactly at window edge (included)
    ]
    const result = correlateNews(events, news, 3)
    expect(result[0].relatedNews).toHaveLength(3)  // capped at 3
  })

  it('sorts news by proximity to event date (closest first)', () => {
    const events = [makeEvent(BASE)]
    const news = [
      makeNews(BASE - 3 * DAY, 'Far before'),   // 3 days away
      makeNews(BASE + 1 * DAY, 'Close after'),  // 1 day away (closest)
      makeNews(BASE - 2 * DAY, 'Near before'),  // 2 days away
    ]
    const result = correlateNews(events, news, 3)
    expect(result[0].relatedNews[0].headline).toBe('Close after')
    expect(result[0].relatedNews[1].headline).toBe('Near before')
    expect(result[0].relatedNews[2].headline).toBe('Far before')
  })

  it('caps related news at 3 items per event', () => {
    const events = [makeEvent(BASE)]
    const news = Array.from({ length: 10 }, (_, i) =>
      makeNews(BASE + i * 3600, `News ${i}`),
    )
    const result = correlateNews(events, news, 3)
    expect(result[0].relatedNews).toHaveLength(3)
  })

  it('handles multiple events independently', () => {
    const event1 = makeEvent(BASE)
    const event2 = makeEvent(BASE + 10 * DAY)
    const news = [
      makeNews(BASE, 'For event1'),
      makeNews(BASE + 10 * DAY, 'For event2'),
    ]
    const result = correlateNews([event1, event2], news, 3)
    expect(result[0].relatedNews[0].headline).toBe('For event1')
    expect(result[1].relatedNews[0].headline).toBe('For event2')
  })

  it('handles news that overlaps multiple event windows', () => {
    // Events 5 days apart, window=3 → news at day 2 is in both windows
    const event1 = makeEvent(BASE)
    const event2 = makeEvent(BASE + 5 * DAY)
    const sharedNews = makeNews(BASE + 2 * DAY, 'Shared news')
    const result = correlateNews([event1, event2], [sharedNews], 3)
    expect(result[0].relatedNews).toHaveLength(1)
    expect(result[1].relatedNews).toHaveLength(1)
  })

  it('preserves all PriceEvent fields on each EnrichedEvent', () => {
    const event = makeEvent(BASE)
    const result = correlateNews([event], [], 3)
    expect(result[0].date).toBe(event.date)
    expect(result[0].timestamp).toBe(event.timestamp)
    expect(result[0].price).toBe(event.price)
    expect(result[0].prevPrice).toBe(event.prevPrice)
    expect(result[0].change).toBe(event.change)
    expect(result[0].direction).toBe(event.direction)
  })

  it('returns empty array when events is empty', () => {
    const result = correlateNews([], [makeNews(BASE)], 3)
    expect(result).toEqual([])
  })
})
