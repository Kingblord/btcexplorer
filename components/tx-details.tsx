'use client'

import { Transaction } from '@/lib/mempool-api'
import { formatBTC, formatDateTime, formatUSD } from '@/lib/format'
import { Copy, Check, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

interface TxDetailsProps {
  tx: Transaction
  btcPrice: number | null
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(text).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={handleCopy}
      className="flex items-center justify-center rounded transition-colors"
      style={{ color: copied ? '#4caf7d' : '#7a9bbf', padding: '2px' }}
      title="Copy to clipboard"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  )
}

function DetailRow({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div
      className="flex items-start justify-between gap-4 px-5 py-3"
      style={{ borderBottom: '1px solid #162c45' }}
    >
      <span className="text-xs font-semibold uppercase tracking-wider flex-shrink-0" style={{ color: '#7a9bbf', minWidth: 140 }}>
        {label}
      </span>
      <span className={`text-sm text-right break-all ${mono ? 'font-mono' : ''}`} style={{ color: '#c8d8f0' }}>
        {value}
      </span>
    </div>
  )
}

export function TxDetails({ tx, btcPrice }: TxDetailsProps) {
  const totalInput = tx.vin.reduce((sum, inp) => sum + (inp.prevout?.value || 0), 0)
  const totalOutput = tx.vout.reduce((sum, o) => sum + o.value, 0)
  const fee = tx.fee ?? (totalInput > 0 ? totalInput - totalOutput : 0)
  const vsize = tx.weight ? Math.ceil(tx.weight / 4) : tx.size
  const feeRate = vsize > 0 && fee > 0 ? (fee / vsize).toFixed(1) : '—'
  const feeBTC = fee > 0 ? formatBTC(fee) : '0.00000000'
  const totalOutputUSD = formatUSD(totalOutput, btcPrice)
  const totalInputUSD = totalInput > 0 ? formatUSD(totalInput, btcPrice) : null
  const feeUSD = fee > 0 ? formatUSD(fee, btcPrice) : null

  const isCoinbase = tx.vin.length === 1 && tx.vin[0].is_coinbase

  return (
    <div>
      {/* Page title */}
      <div className="mb-6 flex items-center gap-3">
        <div
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: '#1a3a5c', border: '1px solid #2a5a8c' }}
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" style={{ color: '#f7931a' }}>
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8.5 8h4.5c1.1 0 2 .9 2 2s-.9 2-2 2H8.5V8z" stroke="currentColor" strokeWidth="1.2" />
            <path d="M8.5 12h5c1.1 0 2 .9 2 2s-.9 2-2 2H8.5V12z" stroke="currentColor" strokeWidth="1.2" />
            <path d="M10 6.5v1.5M10 16v1.5M13 6.5v1.5M13 16v1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold" style={{ color: '#c8d8f0' }}>
          Bitcoin Transaction
        </h1>
      </div>

      {/* TXID row */}
      <div className="mb-2 flex items-center gap-2 min-w-0">
        {/* Full hash on sm+, truncated on mobile */}
        <span className="hidden sm:block break-all font-mono text-sm" style={{ color: '#7a9bbf' }}>
          {tx.txid}
        </span>
        <span className="block sm:hidden font-mono text-xs truncate" style={{ color: '#7a9bbf' }}>
          {tx.txid.substring(0, 20)}…{tx.txid.substring(tx.txid.length - 10)}
        </span>
        <CopyButton text={tx.txid} />
      </div>

      {/* Status banner */}
      {!tx.status.confirmed && (
        <div
          className="mb-6 rounded px-4 py-3 text-sm"
          style={{ backgroundColor: '#1a2e0a', border: '1px solid #2a4a1a', color: '#a0c060' }}
        >
          The transaction is currently unconfirmed by the network. Transaction fee was {feeBTC} BTC.
        </div>
      )}
      {tx.status.confirmed && (
        <div
          className="mb-6 rounded px-4 py-3 text-sm"
          style={{ backgroundColor: '#0a2218', border: '1px solid #1a4a2a', color: '#4caf7d' }}
        >
          Transaction confirmed in block{' '}
          <span className="font-semibold" style={{ color: '#6ab0ff' }}>
            {tx.status.block_height?.toLocaleString()}
          </span>{' '}
          on {formatDateTime(tx.status.block_time)}.
        </div>
      )}

      {/* Details table */}
      <div
        className="mb-6 overflow-hidden"
        style={{ border: '1px solid #1e3a5f', borderRadius: '6px', backgroundColor: '#0d1f37' }}
      >
        <DetailRow label="Status" value={
          <span
            className="rounded px-2 py-0.5 text-xs font-semibold uppercase"
            style={{
              backgroundColor: tx.status.confirmed ? '#0a2218' : '#1a1a0a',
              color: tx.status.confirmed ? '#4caf7d' : '#f0c040',
              border: `1px solid ${tx.status.confirmed ? '#1a4a2a' : '#3a3a0a'}`,
            }}
          >
            {tx.status.confirmed ? 'confirmed' : 'unconfirmed'}
          </span>
        } />
        {!tx.status.confirmed && (
          <DetailRow label="ETA" value="in 1 block" />
        )}
        <DetailRow
          label="Transaction Fees"
          value={
            <span>
              {feeBTC} BTC ({feeRate} sat/vB)
              {feeUSD && (
                <span className="ml-2 text-xs" style={{ color: '#7a9bbf' }}>≈ {feeUSD}</span>
              )}
            </span>
          }
        />
        <DetailRow label="Size" value={`${tx.size?.toLocaleString() ?? '—'} B`} />
        <DetailRow label="Virtual Size" value={`${vsize?.toLocaleString() ?? '—'} vB`} />
        <DetailRow label="Weight Units" value={`${tx.weight?.toLocaleString() ?? '—'} WU`} />
        <DetailRow label="Version" value={tx.version} />
        <DetailRow label="Lock Time" value={tx.locktime} />
        {tx.status.confirmed && tx.status.block_hash && (
          <DetailRow
            label="Block Hash"
            value={
              <span className="font-mono text-xs" style={{ color: '#6ab0ff' }}>
                {tx.status.block_hash}
              </span>
            }
          />
        )}
        {isCoinbase && (
          <DetailRow
            label="SegWit Fee Savings"
            value="Coinbase — block reward transaction"
          />
        )}
      </div>

      {/* Input / Output flow card */}
      <div
        className="overflow-hidden"
        style={{ border: '1px solid #1e3a5f', borderRadius: '6px', backgroundColor: '#0d1f37' }}
      >
        {/* Card header */}
        <div
          className="flex items-center justify-between px-5 py-3"
          style={{ borderBottom: '1px solid #1e3a5f', backgroundColor: '#0f2340' }}
        >
          <span className="font-mono text-xs break-all" style={{ color: '#7a9bbf' }}>
            {tx.txid.substring(0, 24)}...{tx.txid.substring(tx.txid.length - 8)}
          </span>
          <button
            className="flex items-center gap-1.5 rounded px-3 py-1 text-xs font-semibold transition-colors"
            style={{ border: '1px solid #2a4a70', color: '#c8d8f0', backgroundColor: '#1a3a5c' }}
          >
            DETAILS <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        {/* Inputs + arrow + Outputs */}
        <div className="flex flex-col sm:flex-row items-stretch gap-0">
          {/* Inputs */}
          <div className="flex-1 p-4 sm:[border-bottom:none]" style={{ borderBottom: '1px solid #1e3a5f' }}>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#7a9bbf' }}>
              {tx.vin.length} Input{tx.vin.length !== 1 ? 's' : ''}
            </p>
            <div className="space-y-2">
              {tx.vin.map((inp, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded px-3 py-2"
                  style={{ backgroundColor: '#0a1a30', border: '1px solid #162c45' }}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    {inp.is_coinbase ? (
                      <span
                        className="rounded px-1.5 py-0.5 text-xs font-bold"
                        style={{ backgroundColor: '#1a3a5c', color: '#6ab0ff' }}
                      >
                        COINBASE
                      </span>
                    ) : (
                      <div className="min-w-0">
                        <span
                          className="font-mono text-xs"
                          style={{ color: '#6ab0ff' }}
                          title={inp.txid}
                        >
                          {inp.txid
                            ? `${inp.txid.substring(0, 10)}...${inp.txid.substring(inp.txid.length - 6)}:${inp.vout}`
                            : '—'}
                        </span>
                        {inp.prevout?.scriptpubkey_address && (
                          <Link
                            href={`/address/${inp.prevout.scriptpubkey_address}`}
                            className="block font-mono text-xs truncate mt-0.5 hover:underline"
                            style={{ color: '#6ab0ff' }}
                            title={inp.prevout.scriptpubkey_address}
                          >
                            {inp.prevout.scriptpubkey_address.substring(0, 16)}...
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                  {inp.prevout?.value !== undefined && inp.prevout.value > 0 && (
                    <span className="flex-shrink-0 text-xs font-semibold" style={{ color: '#c8d8f0' }}>
                      {formatBTC(inp.prevout.value)} BTC
                    </span>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs" style={{ color: '#7a9bbf' }}>Total</span>
              <div className="text-right">
                <span className="text-xs font-semibold" style={{ color: '#c8d8f0' }}>
                  {totalInput > 0 ? `${formatBTC(totalInput)} BTC` : isCoinbase ? 'Block Reward' : '—'}
                </span>
                {totalInputUSD && (
                  <p className="text-xs" style={{ color: '#7a9bbf' }}>≈ {totalInputUSD}</p>
                )}
              </div>
            </div>
          </div>

          {/* Arrow — points right on desktop, down on mobile */}
          <div className="flex flex-shrink-0 items-center justify-center py-2 sm:py-0 sm:px-3" style={{ color: '#2a4a70', borderBottom: '1px solid #1e3a5f' }}>
            <ChevronRight className="hidden sm:block h-5 w-5" />
            <svg className="block sm:hidden h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
          </div>

          {/* Outputs */}
          <div className="flex-1 p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#7a9bbf' }}>
              {tx.vout.length} Output{tx.vout.length !== 1 ? 's' : ''}
            </p>
            <div className="space-y-2">
              {tx.vout.map((out, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded px-3 py-2"
                  style={{ backgroundColor: '#0a1a30', border: '1px solid #162c45' }}
                >
                  <div className="flex min-w-0 flex-1 items-center">
                    {out.scriptpubkey_address ? (
                      <Link
                        href={`/address/${out.scriptpubkey_address}`}
                        className="font-mono text-xs truncate hover:underline"
                        style={{ color: '#6ab0ff' }}
                        title={out.scriptpubkey_address}
                      >
                        {out.scriptpubkey_address.substring(0, 16)}...{out.scriptpubkey_address.substring(out.scriptpubkey_address.length - 6)}
                      </Link>
                    ) : (
                      <span className="font-mono text-xs" style={{ color: '#4a6a8a' }}>
                        {out.scriptpubkey_type === 'op_return' ? 'OP_RETURN' : out.scriptpubkey_type}
                      </span>
                    )}
                  </div>
                  <span className="flex-shrink-0 text-xs font-semibold" style={{ color: '#c8d8f0' }}>
                    {formatBTC(out.value)} BTC
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs" style={{ color: '#7a9bbf' }}>Total</span>
              <div className="text-right">
                <span className="text-xs font-semibold" style={{ color: '#c8d8f0' }}>
                  {formatBTC(totalOutput)} BTC
                </span>
                {totalOutputUSD && (
                  <p className="text-xs" style={{ color: '#7a9bbf' }}>≈ {totalOutputUSD}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Fee footer */}
        <div
          className="flex items-center justify-end gap-4 px-5 py-3"
          style={{ borderTop: '1px solid #1e3a5f', backgroundColor: '#0a1525' }}
        >
          {!tx.status.confirmed && (
            <span
              className="rounded px-2 py-0.5 text-xs font-bold uppercase"
              style={{ backgroundColor: '#1a1a0a', color: '#f0c040', border: '1px solid #3a3a0a' }}
            >
              UNCONFIRMED
            </span>
          )}
          <div className="text-right">
            <span className="text-sm font-bold" style={{ color: '#c8d8f0' }}>
              {formatBTC(totalOutput)} BTC
            </span>
            {totalOutputUSD && (
              <p className="text-xs" style={{ color: '#7a9bbf' }}>≈ {totalOutputUSD}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
