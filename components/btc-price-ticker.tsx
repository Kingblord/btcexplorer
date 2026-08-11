'use client'

import { useState, useEffect, useCallback } from 'react'
import { formatBTCPrice } from '@/lib/format'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface BTCPriceTickerProps {
  initialPrice: number | null
}

export function BTCPriceTicker({ initialPrice }: BTCPriceTickerProps) {
  const [price, setPrice] = useState<number | null>(initialPrice)
  const [prevPrice, setPrevPrice] = useState<number | null>(initialPrice)
  const [flash, setFlash] = useState<'up' | 'down' | null>(null)

  const fetchPrice = useCallback(async () => {
    try {
      const res = await fetch(
        'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd',
        { cache: 'no-store' }
      )
      if (!res.ok) return
      const data = await res.json()
      const newPrice: number | null = data?.bitcoin?.usd ?? null
      if (newPrice !== null) {
        setPrice(prev => {
          if (prev !== null && newPrice !== prev) {
            setFlash(newPrice > prev ? 'up' : 'down')
            setTimeout(() => setFlash(null), 1200)
          }
          setPrevPrice(prev)
          return newPrice
        })
      }
    } catch {
      // silently fail — keep showing last known price
    }
  }, [])

  // Poll every 60 seconds
  useEffect(() => {
    const id = setInterval(fetchPrice, 60_000)
    return () => clearInterval(id)
  }, [fetchPrice])

  if (!price) return null

  const up = prevPrice === null || price >= prevPrice
  const flashColor = flash === 'up' ? '#4caf7d' : flash === 'down' ? '#e05c5c' : undefined

  return (
    <div
      className="flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold font-mono transition-colors"
      style={{
        backgroundColor: flash ? (flash === 'up' ? '#0a2218' : '#1a0a0a') : '#0a1525',
        border: `1px solid ${flash ? (flash === 'up' ? '#1a4a2a' : '#3a1a1a') : '#1a2e4a'}`,
        color: flashColor ?? (up ? '#4caf7d' : '#e05c5c'),
        transition: 'color 0.4s, background-color 0.4s, border-color 0.4s',
      }}
      title="BTC/USD — updates every 60s via CoinGecko"
    >
      {up
        ? <TrendingUp className="h-3 w-3 flex-shrink-0" />
        : <TrendingDown className="h-3 w-3 flex-shrink-0" />
      }
      BTC {formatBTCPrice(price)}
    </div>
  )
}
