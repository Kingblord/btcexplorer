import { getLatestTransactions, getBTCPrice } from '@/lib/mempool-api'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { formatBTC, formatRelativeTime, formatUSD } from '@/lib/format'
import { HoverLinkRow } from '@/components/hover-link'

export const revalidate = 15

export const metadata = {
  title: 'Bitcoin Transactions | BTCScan',
  description: 'Latest Bitcoin transactions from the blockchain.',
}

export default async function TransactionsPage() {
  const [transactions, btcPrice] = await Promise.all([
    getLatestTransactions(25),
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
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" strokeLinecap="round" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold" style={{ color: '#c8d8f0' }}>
              Latest Transactions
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
                gridTemplateColumns: '1fr 140px 80px 110px 90px',
                borderBottom: '1px solid #1e3a5f',
              }}
            >
              <span>Transaction ID</span>
              <span className="text-right">Value (BTC)</span>
              <span className="text-right">Size (vB)</span>
              <span className="text-right">Fee Rate</span>
              <span className="text-right">Age</span>
            </div>

            {transactions.length === 0 ? (
              <div className="px-4 py-12 text-center text-sm" style={{ color: '#7a9bbf' }}>
                Loading transactions...
              </div>
            ) : (
              transactions.map((tx, i) => {
                const totalValue = (tx.vout ?? []).reduce((s, o) => s + (o?.value || 0), 0)
                const totalIn = (tx.vin ?? []).reduce((s, inp) => s + (inp?.prevout?.value || 0), 0)
                const fee = tx.fee ?? (totalIn > 0 ? totalIn - totalValue : 0)
                const vsize = tx.weight ? Math.ceil(tx.weight / 4) : (tx.size ?? 0)
                const feeRate = vsize > 0 && fee > 0 ? `${(fee / vsize).toFixed(1)}` : '—'
                const age = tx.status.block_time
                  ? formatRelativeTime(tx.status.block_time)
                  : tx.status.confirmed ? 'confirmed' : 'pending'
                const isCoinbase = tx.vin.length === 1 && tx.vin[0]?.is_coinbase
                const valueUSD = formatUSD(totalValue, btcPrice)

                return (
                  <HoverLinkRow
                    key={tx.txid}
                    href={`/tx/${tx.txid}`}
                    even={i % 2 === 0}
                    className="flex flex-col sm:grid items-start sm:items-center px-4 py-3 gap-1 sm:gap-0 text-sm"
                    style={{
                      gridTemplateColumns: '1fr 140px 80px 110px 90px',
                      borderBottom: i < transactions.length - 1 ? '1px solid #162c45' : 'none',
                    }}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      {isCoinbase && (
                        <span
                          className="flex-shrink-0 rounded px-1.5 py-0.5 text-xs font-bold"
                          style={{ backgroundColor: '#1a3a5c', color: '#6ab0ff', border: '1px solid #2a4a70' }}
                        >
                          COINBASE
                        </span>
                      )}
                      <span
                        className="font-mono text-xs truncate"
                        style={{ color: '#6ab0ff' }}
                      >
                        {tx.txid}
                      </span>
                    </div>

                    <div className="hidden sm:flex flex-col items-end">
                      <span className="font-mono text-xs" style={{ color: '#c8d8f0' }}>{formatBTC(totalValue)}</span>
                      {valueUSD && <span className="text-xs" style={{ color: '#7a9bbf' }}>≈ {valueUSD}</span>}
                    </div>
                    <span className="hidden sm:block text-right text-xs" style={{ color: '#c8d8f0' }}>
                      {vsize > 0 ? vsize.toLocaleString() : '—'}
                    </span>
                    <span className="hidden sm:block text-right text-xs" style={{ color: '#c8d8f0' }}>
                      {feeRate !== '—' ? `${feeRate} sat/vB` : '—'}
                    </span>
                    <span className="hidden sm:block text-right text-xs" style={{ color: '#7a9bbf' }}>
                      {age}
                    </span>

                    {/* Mobile secondary row */}
                    <span className="block sm:hidden text-xs" style={{ color: '#7a9bbf' }}>
                      {formatBTC(totalValue)} BTC &middot; {feeRate !== '—' ? `${feeRate} sat/vB` : 'no fee'} &middot; {age}
                    </span>
                  </HoverLinkRow>
                )
              })
            )}
          </div>

          {transactions.length > 0 && (
            <p className="mt-4 text-center text-xs" style={{ color: '#4a6a8a' }}>
              Showing the latest {transactions.length} confirmed transactions. Data sourced from{' '}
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
