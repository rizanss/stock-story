import type { PriceEvent } from '@/types'

/**
 * Detect significant price movements from daily closing prices.
 *
 * @param closes     - Array of daily closing prices
 * @param timestamps - Array of Unix timestamps (seconds), same length as closes
 * @param threshold  - Minimum absolute percentage change to qualify (default: 0.03 = 3%)
 * @returns Array of PriceEvent objects for each qualifying day
 */
export function detectEvents(
  closes: number[],
  timestamps: number[],
  threshold = 0.03,
): PriceEvent[] {
  if (!closes || closes.length < 2 || !timestamps || timestamps.length < 2) {
    return []
  }

  const events: PriceEvent[] = []

  for (let i = 1; i < closes.length; i++) {
    const prev = closes[i - 1]
    const curr = closes[i]

    // Skip invalid values
    if (!isFinite(prev) || !isFinite(curr) || prev === 0) {
      continue
    }

    const rawChange = (curr - prev) / prev

    if (Math.abs(rawChange) >= threshold) {
      events.push({
        date: new Date(timestamps[i] * 1000).toISOString().split('T')[0],
        timestamp: timestamps[i],
        price: curr,
        prevPrice: prev,
        change: parseFloat((rawChange * 100).toFixed(2)),
        direction: rawChange > 0 ? 'spike' : 'drop',
      })
    }
  }

  return events
}
