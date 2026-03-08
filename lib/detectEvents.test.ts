import { detectEvents } from './detectEvents'

// Helper: generate Unix timestamps spaced 1 day apart from a start
function makeDayTimestamps(count: number, startMs = 1700000000000): number[] {
  const DAY = 86400
  const startSec = Math.floor(startMs / 1000)
  return Array.from({ length: count }, (_, i) => startSec + i * DAY)
}

describe('detectEvents', () => {
  it('returns empty array for empty input', () => {
    expect(detectEvents([], [], 0.03)).toEqual([])
  })

  it('returns empty array for single price point', () => {
    const ts = makeDayTimestamps(1)
    expect(detectEvents([100], ts, 0.03)).toEqual([])
  })

  it('detects a spike when change >= threshold', () => {
    // Day 1→2: +5% spike
    const closes = [100, 105, 105.5]
    const timestamps = makeDayTimestamps(3)
    const events = detectEvents(closes, timestamps, 0.03)
    expect(events).toHaveLength(1)
    expect(events[0].direction).toBe('spike')
    expect(events[0].change).toBe(5)
    expect(events[0].price).toBe(105)
    expect(events[0].prevPrice).toBe(100)
  })

  it('detects a drop when change <= -threshold', () => {
    // Day 1→2: -4% drop
    const closes = [100, 96, 96]
    const timestamps = makeDayTimestamps(3)
    const events = detectEvents(closes, timestamps, 0.03)
    expect(events).toHaveLength(1)
    expect(events[0].direction).toBe('drop')
    expect(events[0].change).toBe(-4)
  })

  it('ignores moves below threshold', () => {
    // Day 1→2: +1.5% (below 3% threshold)
    const closes = [100, 101.5, 100]
    const timestamps = makeDayTimestamps(3)
    const events = detectEvents(closes, timestamps, 0.03)
    expect(events).toHaveLength(0)
  })

  it('detects multiple events in a series', () => {
    const closes = [100, 106, 106, 98, 98]
    const timestamps = makeDayTimestamps(5)
    const events = detectEvents(closes, timestamps, 0.03)
    expect(events).toHaveLength(2)
    expect(events[0].direction).toBe('spike')
    expect(events[1].direction).toBe('drop')
  })

  it('uses custom threshold correctly', () => {
    // 2% move — passes 1% threshold but not 3%
    const closes = [100, 102]
    const timestamps = makeDayTimestamps(2)
    expect(detectEvents(closes, timestamps, 0.01)).toHaveLength(1)
    expect(detectEvents(closes, timestamps, 0.03)).toHaveLength(0)
  })

  it('skips NaN values without throwing', () => {
    const closes = [100, NaN, 110]
    const timestamps = makeDayTimestamps(3)
    // NaN→110 should be skipped; 100→NaN also skipped
    expect(() => detectEvents(closes, timestamps, 0.03)).not.toThrow()
    expect(detectEvents(closes, timestamps, 0.03)).toHaveLength(0)
  })

  it('formats date as ISO YYYY-MM-DD string', () => {
    const closes = [100, 110]
    // 2024-01-15 00:00:00 UTC → timestamp 1705276800
    const timestamps = [1705276800, 1705363200]
    const events = detectEvents(closes, timestamps, 0.03)
    expect(events[0].date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('formats change as percentage with 2 decimal places', () => {
    const closes = [100, 103.456789]
    const timestamps = makeDayTimestamps(2)
    const events = detectEvents(closes, timestamps, 0.03)
    expect(events[0].change).toBe(3.46)
  })
})
