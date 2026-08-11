'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface LiveUpdaterProps {
  interval?: number
}

export function LiveUpdater({ interval = 30000 }: LiveUpdaterProps) {
  const router = useRouter()
  const [secondsLeft, setSecondsLeft] = useState(interval / 1000)
  const [pulse, setPulse] = useState(false)

  useEffect(() => {
    const refreshId = setInterval(() => {
      router.refresh()
      setPulse(true)
      setSecondsLeft(interval / 1000)
      setTimeout(() => setPulse(false), 600)
    }, interval)

    const countId = setInterval(() => {
      setSecondsLeft(prev => (prev <= 1 ? interval / 1000 : prev - 1))
    }, 1000)

    return () => {
      clearInterval(refreshId)
      clearInterval(countId)
    }
  }, [router, interval])

  return (
    <div className="flex items-center gap-1.5" title={`Auto-refreshes in ${secondsLeft}s`}>
      {/* Pulsing live dot */}
      <span
        className="relative flex h-2 w-2"
      >
        <span
          className="absolute inline-flex h-full w-full rounded-full opacity-75"
          style={{
            backgroundColor: '#4caf7d',
            animation: pulse ? 'ping 0.6s ease-out' : 'ping 1.5s cubic-bezier(0,0,0.2,1) infinite',
          }}
        />
        <span
          className="relative inline-flex h-2 w-2 rounded-full"
          style={{ backgroundColor: '#4caf7d' }}
        />
      </span>
      <span className="text-xs font-medium" style={{ color: '#4caf7d' }}>
        LIVE
      </span>
      <span className="text-xs" style={{ color: '#4a6a8a' }}>
        ·{secondsLeft}s
      </span>
    </div>
  )
}
