'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { formatBTC, formatDateTime, formatUSD } from '@/lib/format'
import type { MempoolBlock, Transaction } from '@/lib/mempool-api'

interface BlocksTableProps {
  blocks: MempoolBlock[]
  btcPrice: number | null
}

interface TxsTableProps {
  transactions: Transaction[]
  btcPrice: number | null
}

function useHover() {
  return {
    onMouseEnter: (e: React.MouseEvent<HTMLAnchorElement>) => {
      e.currentTarget.style.backgroundColor = '#102038'
    },
    onMouseLeave: (e: React.MouseEvent<HTMLAnchorElement>, even: boolean) => {
      e.currentTarget.style.backgroundColor = even ? '#0a1a30' : '#0d1f37'
    },
  }
}

export function BlocksTable({ blocks, btcPrice }: BlocksTableProps) {
  return (
    <section className="mb-10">
      <h2 className="mb-4 text-base font-semibold" style={{ color: '#c8d8f0' }}>
        Latest Blocks
      </h2>
      <div style={{ border: '1px solid #1e3a5f', borderRadius: '6px', overflow: 'hidden' }}>
        {/* Table header */}
        <div
          className="hidden sm:grid text-xs font-semibold uppercase tracking-wider px-4 py-2"
          style={{
            backgroundColor: '#0f2340',
            color: '#7a9bbf',
            gridTemplateColumns: '80px 1fr 100px 100px 120px',
            borderBottom: '1px solid #1e3a5f',
          }}
        >
          <span>Height</span>
          <span>Timestamp</span>
          <span className="text-right">Transactions</span>
          <span className="text-right">Size (KB)</span>
          <span className="text-right">Weight (KWU)</span>
        </div>

        {blocks.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm" style={{ color: '#7a9bbf' }}>
            Loading blocks...
          </div>
        ) : (
          blocks.map((block, i) => {
            // Approximate block reward + fees as block value — rough heuristic using subsidy
            // We show reward as ~3.125 BTC subsidy (post-halving) for USD context
            const subsidySats = 312_500_000 // 3.125 BTC
            const usdEstimate = formatUSD(subsidySats, btcPrice)
            return (
              <Link
                key={block.id}
                href={`/block/${block.id}`}
                className="flex flex-col sm:grid items-start sm:items-center px-4 py-3 transition-colors text-sm gap-1 sm:gap-0"
                style={{
                  gridTemplateColumns: '80px 1fr 100px 100px 120px',
                  backgroundColor: i % 2 === 0 ? '#0a1a30' : '#0d1f37',
                  borderBottom: i < blocks.length - 1 ? '1px solid #162c45' : 'none',
                  textDecoration: 'none',
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#102038')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = i % 2 === 0 ? '#0a1a30' : '#0d1f37')}
              >
                <span className="font-mono font-semibold text-sm" style={{ color: '#6ab0ff' }}>
                  {block.height.toLocaleString()}
                </span>
                <span className="text-xs sm:text-sm" style={{ color: '#c8d8f0' }}>
                  {formatDateTime(block.timestamp)}
                </span>
                <span className="hidden sm:block text-right" style={{ color: '#c8d8f0' }}>
                  {block.tx_count.toLocaleString()}
                </span>
                <span className="hidden sm:block text-right" style={{ color: '#c8d8f0' }}>
                  {(block.size / 1000).toFixed(3)}
                </span>
                <div className="hidden sm:flex flex-col items-end">
                  <span style={{ color: '#c8d8f0' }}>{(block.weight / 1000).toFixed(3)}</span>
                  {usdEstimate && (
                    <span className="text-xs" style={{ color: '#7a9bbf' }}>≈ {usdEstimate}</span>
                  )}
                </div>
                {/* Mobile extra info */}
                <span className="block sm:hidden text-xs" style={{ color: '#7a9bbf' }}>
                  {block.tx_count.toLocaleString()} txs · {(block.size / 1000).toFixed(1)} KB
                  {usdEstimate && ` · ≈ ${usdEstimate}`}
                </span>
              </Link>
            )
          })
        )}

        <Link
          href="/blocks"
          className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors hover:opacity-80"
          style={{
            backgroundColor: '#0f2340',
            color: '#6ab0ff',
            borderTop: '1px solid #1e3a5f',
            textDecoration: 'none',
          }}
        >
          View more blocks <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  )
}

export function TransactionsTable({ transactions, btcPrice }: TxsTableProps) {
  return (
    <section className="mb-12">
      <h2 className="mb-4 text-base font-semibold" style={{ color: '#c8d8f0' }}>
        Latest Transactions
      </h2>
      <div style={{ border: '1px solid #1e3a5f', borderRadius: '6px', overflow: 'hidden' }}>
        {/* Table header */}
        <div
          className="hidden sm:grid text-xs font-semibold uppercase tracking-wider px-4 py-2"
          style={{
            backgroundColor: '#0f2340',
            color: '#7a9bbf',
            gridTemplateColumns: '1fr 150px 80px 100px',
            borderBottom: '1px solid #1e3a5f',
          }}
        >
          <span>Transaction ID</span>
          <span className="text-right">Value</span>
          <span className="text-right">Size</span>
          <span className="text-right">Fee</span>
        </div>

        {transactions.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm" style={{ color: '#7a9bbf' }}>
            Loading transactions...
          </div>
        ) : (
          transactions.map((tx, i) => {
            const totalValue = (tx.vout ?? []).reduce((s, o) => s + (o?.value || 0), 0)
            const totalIn = (tx.vin ?? []).reduce((s, inp) => s + (inp?.prevout?.value || 0), 0)
            const fee = tx.fee ?? (totalIn > 0 ? totalIn - totalValue : 0)
            const vsize = tx.weight ? Math.ceil(tx.weight / 4) : (tx.size ?? 0)
            const feeRate = vsize > 0 && fee > 0 ? `${(fee / vsize).toFixed(1)} sat/vB` : '—'
            const usd = formatUSD(totalValue, btcPrice)

            return (
              <Link
                key={tx.txid}
                href={`/tx/${tx.txid}`}
                className="flex flex-col sm:grid items-start sm:items-center px-4 py-3 transition-colors gap-1 sm:gap-0 min-w-0 w-full"
                style={{
                  gridTemplateColumns: '1fr 150px 80px 100px',
                  backgroundColor: i % 2 === 0 ? '#0a1a30' : '#0d1f37',
                  borderBottom: i < transactions.length - 1 ? '1px solid #162c45' : 'none',
                  textDecoration: 'none',
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#102038')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = i % 2 === 0 ? '#0a1a30' : '#0d1f37')}
              >
                {/* Truncated txid — full on desktop, shortened on mobile */}
                <span className="hidden sm:block font-mono text-xs truncate max-w-full" style={{ color: '#6ab0ff' }}>
                  {tx.txid}
                </span>
                <span className="block sm:hidden font-mono text-xs" style={{ color: '#6ab0ff' }}>
                  {tx.txid.substring(0, 14)}…{tx.txid.substring(tx.txid.length - 8)}
                </span>
                {/* Value + USD */}
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-xs font-mono" style={{ color: '#c8d8f0' }}>
                    {formatBTC(totalValue)} BTC
                  </span>
                  {usd && (
                    <span className="text-xs" style={{ color: '#7a9bbf' }}>≈ {usd}</span>
                  )}
                </div>
                <span className="hidden sm:block text-right text-xs" style={{ color: '#c8d8f0' }}>
                  {vsize} vB
                </span>
                <span className="hidden sm:block text-right text-xs" style={{ color: '#c8d8f0' }}>
                  {feeRate}
                </span>
                {/* Mobile: value + fee on one line */}
                <span className="block sm:hidden text-xs" style={{ color: '#7a9bbf' }}>
                  {formatBTC(totalValue)} BTC{usd ? ` (≈ ${usd})` : ''} · {feeRate}
                </span>
              </Link>
            )
          })
        )}

        <Link
          href="/tx"
          className="flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors hover:opacity-80"
          style={{
            backgroundColor: '#0f2340',
            color: '#6ab0ff',
            borderTop: '1px solid #1e3a5f',
            textDecoration: 'none',
          }}
        >
          View more transactions <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  )
}
