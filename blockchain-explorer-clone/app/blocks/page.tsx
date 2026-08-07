import { getBlocks, getBTCPrice } from '@/lib/mempool-api'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { formatDateTime, formatRelativeTime, formatKB, formatUSD } from '@/lib/format'
import Link from 'next/link'
import { HoverLinkRow } from '@/components/hover-link'

export const revalidate = 30

export const metadata = {
  title: 'Bitcoin Blocks | BTCScan',
  description: 'Latest Bitcoin blocks on the blockchain.',
}

export default async function BlocksPage() {
  const [blocks, btcPrice] = await Promise.all([
    getBlocks(15),
    getBTCPrice(),
  ])

  return (
    <>
      <Header btcPrice={btcPrice} />
      <main className="min-h-screen" style={{ backgroundColor: '#0d1b2e' }}>
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">

          {/* Page heading */}
          <div className="mb-6 flex items-center gap-3">
            <div
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: '#1a3a5c', border: '1px solid #2a5a8c' }}
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="#f7931a" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="M3 9h18M9 3v18" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold" style={{ color: '#c8d8f0' }}>
              Bitcoin Blocks
            </h1>
          </div>

          <div
            className="overflow-hidden"
            style={{ border: '1px solid #1e3a5f', borderRadius: '6px' }}
          >
            {/* Table header */}
            <div
              className="hidden sm:grid text-xs font-semibold uppercase tracking-wider px-4 py-3"
              style={{
                backgroundColor: '#0f2340',
                color: '#7a9bbf',
                gridTemplateColumns: '90px 1fr 110px 100px 110px 110px',
                borderBottom: '1px solid #1e3a5f',
              }}
            >
              <span>Height</span>
              <span>Timestamp</span>
              <span className="text-right">Transactions</span>
              <span className="text-right">Size (KB)</span>
              <span className="text-right">Weight (KWU)</span>
              <span className="text-right">Age</span>
            </div>

            {blocks.length === 0 ? (
              <div className="px-4 py-12 text-center text-sm" style={{ color: '#7a9bbf' }}>
                Loading blocks...
              </div>
            ) : (
              blocks.map((block, i) => {
                const subsidySats = 312_500_000 // 3.125 BTC post-halving subsidy
                const rewardUSD = formatUSD(subsidySats, btcPrice)
                return (
                  <HoverLinkRow
                    key={block.id}
                    href={`/block/${block.id}`}
                    even={i % 2 === 0}
                    className="flex flex-col sm:grid items-start sm:items-center px-4 py-3 gap-1 sm:gap-0 text-sm"
                    style={{
                      gridTemplateColumns: '90px 1fr 110px 100px 110px 110px',
                      borderBottom: i < blocks.length - 1 ? '1px solid #162c45' : 'none',
                    }}
                  >
                    <span className="font-mono font-semibold text-sm" style={{ color: '#6ab0ff' }}>
                      {block.height.toLocaleString()}
                    </span>
                    <div className="min-w-0">
                      <span className="text-xs sm:text-sm" style={{ color: '#c8d8f0' }}>
                        {formatDateTime(block.timestamp)}
                      </span>
                      <span className="block font-mono text-xs truncate mt-0.5 sm:hidden" style={{ color: '#4a6a8a' }}>
                        {block.id.substring(0, 20)}...
                      </span>
                    </div>
                    <span className="hidden sm:block text-right" style={{ color: '#c8d8f0' }}>
                      {block.tx_count.toLocaleString()}
                    </span>
                    <span className="hidden sm:block text-right" style={{ color: '#c8d8f0' }}>
                      {formatKB(block.size)}
                    </span>
                    <span className="hidden sm:block text-right" style={{ color: '#c8d8f0' }}>
                      {(block.weight / 1000).toFixed(3)}
                    </span>
                    <div className="hidden sm:flex flex-col items-end">
                      <span className="text-xs" style={{ color: '#7a9bbf' }}>
                        {formatRelativeTime(block.timestamp)}
                      </span>
                      {rewardUSD && (
                        <span className="text-xs" style={{ color: '#4a6a8a' }}>≈ {rewardUSD}</span>
                      )}
                    </div>
                    {/* Mobile secondary row */}
                    <span className="block sm:hidden text-xs" style={{ color: '#7a9bbf' }}>
                      {block.tx_count.toLocaleString()} txs &middot; {formatKB(block.size)} KB &middot; {formatRelativeTime(block.timestamp)}
                      {rewardUSD && ` · ≈ ${rewardUSD}`}
                    </span>
                  </HoverLinkRow>
                )
              })
            )}
          </div>

          {blocks.length > 0 && (
            <p className="mt-4 text-center text-xs" style={{ color: '#4a6a8a' }}>
              Showing the latest {blocks.length} blocks. Data sourced from{' '}
              <a
                href="https://mempool.space"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
                style={{ color: '#6ab0ff' }}
              >
                mempool.space
              </a>
              .
            </p>
          )}

        </div>
      </main>
      <Footer />
    </>
  )
}
