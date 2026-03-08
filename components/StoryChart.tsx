'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import type { IChartApi, ISeriesApi } from 'lightweight-charts'
import type { EnrichedEvent, StockApiResponse } from '@/types'

interface StoryChartProps {
  candles: StockApiResponse['candles']
  events: EnrichedEvent[]
}

interface MarkerPosition {
  x: number
  y: number
  event: EnrichedEvent
}

export default function StoryChart({ candles, events }: StoryChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Line'> | null>(null)
  const [markers, setMarkers] = useState<MarkerPosition[]>([])

  const calculateMarkerPositions = useCallback(() => {
    if (!chartRef.current || !seriesRef.current || !containerRef.current) return

    const chart = chartRef.current
    const series = seriesRef.current
    const newMarkers: MarkerPosition[] = []

    for (const event of events) {
      try {
        const x = chart.timeScale().timeToCoordinate(event.date as Parameters<ReturnType<IChartApi['timeScale']>['timeToCoordinate']>[0])
        const y = series.priceToCoordinate(event.price)

        if (x !== null && y !== null && isFinite(x) && isFinite(y)) {
          newMarkers.push({ x, y, event })
        }
      } catch {
        // Skip events that can't be positioned
      }
    }

    setMarkers(newMarkers)
  }, [events])

  useEffect(() => {
    if (!containerRef.current) return

    let chart: IChartApi | null = null

    const init = async () => {
      const { createChart, CrosshairMode } = await import('lightweight-charts')

      if (!containerRef.current) return

      chart = createChart(containerRef.current, {
        layout: {
          background: { color: '#0A0D16' },
          textColor: '#3A4A6A',
        },
        grid: {
          vertLines: { color: '#0D1525' },
          horzLines: { color: '#0D1525' },
        },
        crosshair: {
          mode: CrosshairMode.Normal,
          vertLine: { color: '#1A2D4A', labelBackgroundColor: '#0A0D16' },
          horzLine: { color: '#1A2D4A', labelBackgroundColor: '#0A0D16' },
        },
        rightPriceScale: {
          borderColor: '#1A2035',
        },
        timeScale: {
          borderColor: '#1A2035',
          timeVisible: true,
          secondsVisible: false,
        },
        handleScroll: false,
        handleScale: false,
        autoSize: true,
      })

      chartRef.current = chart

      const lineSeries = chart.addLineSeries({
        color: '#00BFFF',
        lineWidth: 2,
        crosshairMarkerBackgroundColor: '#00BFFF',
        crosshairMarkerBorderColor: '#05080F',
      })

      seriesRef.current = lineSeries

      // Format candle data for lightweight-charts
      const data = candles.timestamps
        .map((t, i) => ({
          time: new Date(t * 1000).toISOString().split('T')[0] as Parameters<typeof lineSeries.setData>[0][number]['time'],
          value: candles.closes[i],
        }))
        .filter((d) => isFinite(d.value))

      lineSeries.setData(data)
      chart.timeScale().fitContent()

      // Calculate marker positions after chart renders
      setTimeout(calculateMarkerPositions, 100)

      // Recalculate on subscription to visible range changes
      chart.timeScale().subscribeVisibleLogicalRangeChange(() => {
        calculateMarkerPositions()
      })
    }

    init()

    // Handle resize
    const resizeObserver = new ResizeObserver(() => {
      calculateMarkerPositions()
    })

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    return () => {
      resizeObserver.disconnect()
      if (chart) {
        chart.remove()
        chartRef.current = null
        seriesRef.current = null
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candles])

  // Recalculate markers when events change
  useEffect(() => {
    if (chartRef.current) {
      setTimeout(calculateMarkerPositions, 150)
    }
  }, [events, calculateMarkerPositions])

  function scrollToEvent(timestamp: number) {
    const el = document.getElementById(`event-${timestamp}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div
      className="relative w-full"
      role="img"
      aria-label="Interactive stock price chart with event markers"
    >
      {/* Chart container */}
      <div
        ref={containerRef}
        className="h-[280px] w-full md:h-[400px]"
      />

      {/* Event marker overlays */}
      {markers.map(({ x, y, event }) => {
        const isSpike = event.direction === 'spike'
        const bg = isSpike ? '#00E676' : '#FF1744'
        const glow = isSpike
          ? '0 0 8px rgba(0,230,118,0.9), 0 0 16px rgba(0,230,118,0.5)'
          : '0 0 8px rgba(255,23,68,0.9), 0 0 16px rgba(255,23,68,0.5)'
        return (
          <button
            key={event.timestamp}
            onClick={() => scrollToEvent(event.timestamp)}
            className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 transition-transform duration-150 hover:scale-[1.5] focus:outline-none focus:scale-[1.5]"
            style={{
              left: x,
              top: y,
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: bg,
              boxShadow: glow,
            }}
            aria-label={`${isSpike ? 'Price spike' : 'Price drop'} of ${event.change > 0 ? '+' : ''}${event.change}% on ${event.date}. Click to see related news.`}
            title={`${event.change > 0 ? '+' : ''}${event.change}% on ${event.date}`}
          />
        )
      })}
    </div>
  )
}
