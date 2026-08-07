import { getBlock, getBlockTransactions, getBTCPrice } from '@/lib/mempool-api'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { formatBTC, formatDateTime, formatRelativeTime, formatKB, formatUSD } from '@/lib/format'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { HoverLinkRow } from '@/components/hover-link'

interface BlockPageProps {
  params: Promise<{ hash: string }>
}

export async function generateMetadata({ params }: BlockPageProps) {
  const { hash } = await params
  return {
    title: `Bitcoin Block ${hash.substring(0, 16)}... | BTCScan`,
    description: `Bitcoin block details for ${hash}`,
  }
}

function DetailRow({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div
      className="flex items-start justify-between gap-4 px-5 py-3"
      style={{ borderBottom: '1px solid #162c45' }}
    >
      <span
        className="flex-shrink-0 text-xs font-semibold uppercase tracking-wider"
        style={{ color: '#7a9bbf', minWidth: 140 }}
      >
        {label}
      </span>
      <span
        className={`break-all text-right text-sm ${mono ? 'font-mono' : ''}`}
        style={{ color: '#c8d8f0' }}
      >
        {value}
      </span>
    </div>
  )
}

export default async function BlockPage({ params }: BlockPageProps) {
  const { hash } = await params
  const [block, txs, btcPrice] = await Promise.all([
    getBlock(hash),
    getBlockTransactions(hash),
    getBTCPrice(),
  ])

  if (!block) notFound()

  const totalFees = txs
    .slice(1) // skip coinbase
    .reduce((sum, tx) => {
      const out = (tx.vout ?? []).reduce((s, o) => s + (o?.value || 0), 0)
      const inp = (tx.vin ?? []).reduce((s, i) => s + (i?.prevout?.value || 0), 0)
      return sum + (tx.fee ?? (inp > 0 ? inp - out : 0))
    }, 0)

  return (
    <>
      <Header btcPrice={btcPrice} />
      <main className="min-h-screen" style={{ backgroundColor: '#0d1b2e' }}>
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">

          {/* Breadcrumb */}
          <nav className="mb-5 flex items-center gap-2 text-xs" style={{ color: '#7a9bbf' }}>
            <Link href="/" className="hover:underline" style={{ color: '#6ab0ff' }}>Explorer</Link>
            <span>/</span>
            <Link href="/blocks" className="hover:underline" style={{ color: '#6ab0ff' }}>Blocks</Link>
            <span>/</span>
            <span style={{ color: '#c8d8f0' }}>#{block.height.toLocaleString()}</span>
          </nav>

          {/* Title */}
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
            <div>
              <h1 className="text-2xl font-bold" style={{ color: '#c8d8f0' }}>
                Block #{block.height.toLocaleString()}
              </h1>
              <p className="mt-0.5 font-mono text-xs" style={{ color: '#7a9bbf' }}>
                {block.id}
              </p>
            </div>
          </div>

          {/* Nav: prev / next blocks */}
          <div className="mb-6 flex items-center gap-3">
            <Link
              href={`/block/${block.previousblockhash}`}
              className="rounded px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-80"
              style={{ backgroundColor: '#1a3a5c', border: '1px solid #2a4a70', color: '#6ab0ff' }}
            >
              &larr; Previous Block
            </Link>
            <span className="text-xs" style={{ color: '#4a6a8a' }}>
              {formatRelativeTime(block.timestamp)}
            </span>
          </div>

          {/* Block details table */}
          <div
            className="mb-8 overflow-hidden"
            style={{ border: '1px solid #1e3a5f', borderRadius: '6px', backgroundColor: '#0d1f37' }}
          >
            <div
              className="px-5 py-3 text-xs font-semibold uppercase tracking-wider"
              style={{ backgroundColor: '#0f2340', color: '#7a9bbf', borderBottom: '1px solid #1e3a5f' }}
            >
              Block Details
            </div>
            <DetailRow label="Height" value={block.height.toLocaleString()} />
            <DetailRow label="Timestamp" value={formatDateTime(block.timestamp)} />
            <DetailRow label="Transactions" value={block.tx_count.toLocaleString()} />
            <DetailRow label="Size" value={`${formatKB(block.size)} KB (${block.size.toLocaleString()} B)`} />
            <DetailRow label="Weight" value={`${(block.weight / 1000).toFixed(3)} KWU (${block.weight.toLocaleString()} WU)`} />
            <DetailRow label="Version" value={`0x${block.version.toString(16).toUpperCase()}`} mono />
            <DetailRow label="Bits" value={`0x${block.bits.toString(16).toUpperCase()}`} mono />
            <DetailRow label="Nonce" value={block.nonce.toLocaleString()} />
            <DetailRow
              label="Merkle Root"
              value={<span className="font-mono text-xs break-all">{block.merkle_root}</span>}
            />
            <DetailRow
              label="Previous Block"
              value={
                <Link
                  href={`/block/${block.previousblockhash}`}
                  className="font-mono text-xs hover:underline"
                  style={{ color: '#6ab0ff' }}
                >
                  {block.previousblockhash}
                </Link>
              }
            />
            {totalFees > 0 && (
              <DetailRow
                label="Total Fees"
                value={
                  <span>
                    {formatBTC(totalFees)} BTC
                    {formatUSD(totalFees, btcPrice) && (
                      <span className="ml-2 text-xs" style={{ color: '#7a9bbf' }}>
                        ≈ {formatUSD(totalFees, btcPrice)}
                      </span>
                    )}
                  </span>
                }
              />
            )}
          </div>

          {/* Transactions in this block */}
          <h2 className="mb-4 text-base font-semibold" style={{ color: '#c8d8f0' }}>
            Transactions ({block.tx_count.toLocaleString()})
          </h2>

          <div
            className="overflow-hidden"
            style={{ border: '1px solid #1e3a5f', borderRadius: '6px' }}
          >
            <div
              className="hidden sm:grid text-xs font-semibold uppercase tracking-wider px-4 py-3"
              style={{
                backgroundColor: '#0f2340',
                color: '#7a9bbf',
                gridTemplateColumns: '1fr 140px 80px 110px',
                borderBottom: '1px solid #1e3a5f',
              }}
            >
              <span>Transaction ID</span>
              <span className="text-right">Value (BTC)</span>
              <span className="text-right">Size (vB)</span>
              <span className="text-right">Fee Rate</span>
            </div>

              {txs.slice(0, 50).map((tx, i) => {
              const totalValue = (tx.vout ?? []).reduce((s, o) => s + (o?.value || 0), 0)
              const totalIn = (tx.vin ?? []).reduce((s, inp) => s + (inp?.prevout?.value || 0), 0)
              const fee = tx.fee ?? (totalIn > 0 ? totalIn - totalValue : 0)
              const vsize = tx.weight ? Math.ceil(tx.weight / 4) : (tx.size ?? 0)
              const feeRate = vsize > 0 && fee > 0 ? `${(fee / vsize).toFixed(1)} sat/vB` : '—'
              const isCoinbase = tx.vin.length === 1 && tx.vin[0]?.is_coinbase
              const valueUSD = formatUSD(totalValue, btcPrice)

              return (
                <HoverLinkRow
                  key={tx.txid}
                  href={`/tx/${tx.txid}`}
                  even={i % 2 === 0}
                  className="flex flex-col sm:grid items-start sm:items-center px-4 py-3 gap-1 sm:gap-0 text-sm"
                  style={{
                    gridTemplateColumns: '1fr 140px 80px 110px',
                    borderBottom: i < Math.min(txs.length, 50) - 1 ? '1px solid #162c45' : 'none',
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
                    <span className="font-mono text-xs truncate" style={{ color: '#6ab0ff' }}>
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
                    {feeRate}
                  </span>
                  <span className="block sm:hidden text-xs" style={{ color: '#7a9bbf' }}>
                    {formatBTC(totalValue)} BTC &middot; {feeRate}
                  </span>
                </HoverLinkRow>
              )
            })}

            {block.tx_count > 50 && (
              <div
                className="px-4 py-3 text-center text-xs"
                style={{ backgroundColor: '#0f2340', color: '#7a9bbf', borderTop: '1px solid #1e3a5f' }}
              >
                Showing first 50 of {block.tx_count.toLocaleString()} transactions.
              </div>
            )}
          </div>

        </div>
      </main>
      <Footer />
    </>
  )
}
