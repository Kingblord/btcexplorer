'use client'

import { Address, AddressTransactions } from '@/lib/mempool-api'
import { formatBTC, formatDateTime, formatUSD } from '@/lib/format'
import { QRCodeCanvas } from 'qrcode.react'
import { Copy, Check, Download, ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

interface AddressDetailsProps {
  address: string
  data: Address
  transactions: AddressTransactions[]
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
      className="flex items-center gap-1.5 rounded px-2 py-1 text-xs transition-colors"
      style={{
        backgroundColor: '#1a3a5c',
        border: '1px solid #2a4a70',
        color: copied ? '#4caf7d' : '#c8d8f0',
      }}
      title="Copy to clipboard"
    >
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: string }) {
  return (
    <div
      className="flex flex-col gap-1 rounded px-4 py-4"
      style={{ backgroundColor: '#0a1a30', border: '1px solid #1e3a5f' }}
    >
      <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#7a9bbf' }}>
        {label}
      </span>
      <span
        className="text-xl font-bold leading-tight font-mono"
        style={{ color: accent ?? '#c8d8f0' }}
      >
        {value}
      </span>
      {sub && (
        <span className="text-xs font-mono" style={{ color: '#4a6a8a' }}>
          {sub}
        </span>
      )}
    </div>
  )
}

function getAddressType(address: string): string {
  if (address.startsWith('bc1p')) return 'Taproot (P2TR)'
  if (address.startsWith('bc1q')) return 'Native SegWit (P2WPKH)'
  if (address.startsWith('3')) return 'Pay-to-Script-Hash (P2SH)'
  if (address.startsWith('1')) return 'Legacy (P2PKH)'
  return 'Unknown'
}

export function AddressDetails({ address, data, transactions, btcPrice }: AddressDetailsProps) {
  const totalReceived = data.chain_stats.funded_txo_sum + data.mempool_stats.funded_txo_sum
  const totalSent = data.chain_stats.spent_txo_sum + data.mempool_stats.spent_txo_sum
  const balance = totalReceived - totalSent
  const txCount = data.chain_stats.tx_count + data.mempool_stats.tx_count
  const balanceUSD = formatUSD(balance, btcPrice)
  const receivedUSD = formatUSD(totalReceived, btcPrice)
  const sentUSD = formatUSD(totalSent, btcPrice)

  const handleDownloadQR = () => {
    const canvas = document.querySelector('canvas')
    if (canvas) {
      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/png')
      link.download = `${address.substring(0, 12)}-qr.png`
      link.click()
    }
  }

  return (
    <div>
      {/* Page title + address */}
      <div className="mb-6">
        <div className="mb-3 flex items-center gap-3">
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
            Bitcoin Address
          </h1>
        </div>

        {/* Address string + copy */}
        <div className="flex flex-wrap items-center gap-2">
          <code
            className="break-all font-mono text-sm"
            style={{ color: '#7a9bbf' }}
          >
            {address}
          </code>
          <CopyButton text={address} />
        </div>

        {/* Address type badge */}
        <div className="mt-2">
          <span
            className="rounded px-2.5 py-1 text-xs font-semibold"
            style={{ backgroundColor: '#1a3a5c', border: '1px solid #2a4a70', color: '#6ab0ff' }}
          >
            {getAddressType(address)}
          </span>
        </div>
      </div>

      {/* Layout: stats + QR */}
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Left: stats grid + transactions */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard
              label="Balance"
              value={`${formatBTC(balance)}`}
              sub={balanceUSD ? `≈ ${balanceUSD}` : `${balance.toLocaleString()} sat`}
              accent="#c8d8f0"
            />
            <StatCard
              label="Total Received"
              value={`${formatBTC(totalReceived)}`}
              sub={receivedUSD ? `≈ ${receivedUSD}` : `${totalReceived.toLocaleString()} sat`}
              accent="#4caf7d"
            />
            <StatCard
              label="Total Sent"
              value={`${formatBTC(totalSent)}`}
              sub={sentUSD ? `≈ ${sentUSD}` : `${totalSent.toLocaleString()} sat`}
              accent="#e05c5c"
            />
            <StatCard
              label="Transactions"
              value={txCount.toLocaleString()}
              sub={`${data.chain_stats.tx_count} confirmed`}
              accent="#c8d8f0"
            />
          </div>

          {/* Chain vs Mempool breakdown */}
          <div
            className="overflow-hidden"
            style={{ border: '1px solid #1e3a5f', borderRadius: '6px' }}
          >
            <div
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider"
              style={{ backgroundColor: '#0f2340', color: '#7a9bbf', borderBottom: '1px solid #1e3a5f' }}
            >
              Breakdown
            </div>
            {[
              { label: 'Funded TXOs (chain)', value: `${data.chain_stats.funded_txo_count} (${formatBTC(data.chain_stats.funded_txo_sum)} BTC)` },
              { label: 'Spent TXOs (chain)', value: `${data.chain_stats.spent_txo_count} (${formatBTC(data.chain_stats.spent_txo_sum)} BTC)` },
              { label: 'Funded TXOs (mempool)', value: `${data.mempool_stats.funded_txo_count} (${formatBTC(data.mempool_stats.funded_txo_sum)} BTC)` },
              { label: 'Spent TXOs (mempool)', value: `${data.mempool_stats.spent_txo_count} (${formatBTC(data.mempool_stats.spent_txo_sum)} BTC)` },
            ].map((row, i, arr) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 px-4 py-2.5"
                style={{ borderBottom: i < arr.length - 1 ? '1px solid #162c45' : 'none', backgroundColor: i % 2 === 0 ? '#0a1a30' : '#0d1f37' }}
              >
                <span className="text-xs" style={{ color: '#7a9bbf' }}>{row.label}</span>
                <span className="font-mono text-xs" style={{ color: '#c8d8f0' }}>{row.value}</span>
              </div>
            ))}
          </div>

          {/* Transactions list */}
          <div
            className="overflow-hidden"
            style={{ border: '1px solid #1e3a5f', borderRadius: '6px' }}
          >
            <div
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider"
              style={{ backgroundColor: '#0f2340', color: '#7a9bbf', borderBottom: '1px solid #1e3a5f' }}
            >
              Latest Transactions ({transactions.length})
            </div>

            {transactions.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm" style={{ color: '#7a9bbf' }}>
                No transactions found for this address.
              </div>
            ) : (
              transactions.map((tx, i) => {
                // Determine if this address received or sent in this tx
                const received = tx.vout
                  .filter(o => o.scriptpubkey_address === address)
                  .reduce((s, o) => s + o.value, 0)
                const sent = tx.vin
                  .filter(inp => inp.prevout?.scriptpubkey_address === address)
                  .reduce((s, inp) => s + (inp.prevout?.value || 0), 0)
                const net = received - sent
                const isReceive = net >= 0

                return (
                  <div
                    key={tx.txid}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                    style={{
                      borderBottom: i < transactions.length - 1 ? '1px solid #162c45' : 'none',
                      backgroundColor: i % 2 === 0 ? '#0a1a30' : '#0d1f37',
                    }}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div
                        className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: isReceive ? '#0a2218' : '#1a0a0a',
                          border: `1px solid ${isReceive ? '#1a4a2a' : '#3a1a1a'}`,
                        }}
                      >
                        {isReceive
                          ? <ArrowDownLeft className="h-3.5 w-3.5" style={{ color: '#4caf7d' }} />
                          : <ArrowUpRight className="h-3.5 w-3.5" style={{ color: '#e05c5c' }} />
                        }
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/tx/${tx.txid}`}
                          className="block font-mono text-xs truncate hover:underline"
                          style={{ color: '#6ab0ff' }}
                          title={tx.txid}
                        >
                          {tx.txid}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-2">
                          <span
                            className="rounded px-1.5 py-0.5 text-xs font-semibold"
                            style={{
                              backgroundColor: tx.status.confirmed ? '#0a2218' : '#1a1a0a',
                              color: tx.status.confirmed ? '#4caf7d' : '#f0c040',
                            }}
                          >
                            {tx.status.confirmed ? 'confirmed' : 'unconfirmed'}
                          </span>
                          {tx.status.block_time && (
                            <span className="text-xs" style={{ color: '#4a6a8a' }}>
                              {formatDateTime(tx.status.block_time)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <p
                        className="font-mono text-sm font-semibold"
                        style={{ color: isReceive ? '#4caf7d' : '#e05c5c' }}
                      >
                        {isReceive ? '+' : '-'}{formatBTC(Math.abs(net))}
                      </p>
                      <p className="text-xs" style={{ color: '#4a6a8a' }}>BTC</p>
                      {(() => {
                        const netUSD = formatUSD(Math.abs(net), btcPrice)
                        return netUSD ? (
                          <p className="text-xs" style={{ color: '#4a6a8a' }}>≈ {netUSD}</p>
                        ) : null
                      })()}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Right: QR Code sidebar */}
        <div className="flex-shrink-0 lg:w-56">
          <div
            className="overflow-hidden"
            style={{ border: '1px solid #1e3a5f', borderRadius: '6px' }}
          >
            <div
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider"
              style={{ backgroundColor: '#0f2340', color: '#7a9bbf', borderBottom: '1px solid #1e3a5f' }}
            >
              QR Code
            </div>
            <div className="p-4">
              <div
                className="flex items-center justify-center rounded p-3"
                style={{ backgroundColor: '#ffffff' }}
              >
                <QRCodeCanvas
                  value={address}
                  size={180}
                  bgColor="#ffffff"
                  fgColor="#000000"
                  level="M"
                />
              </div>
              <button
                onClick={handleDownloadQR}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded py-2 text-xs font-semibold transition-colors hover:opacity-80"
                style={{ backgroundColor: '#1a3a5c', border: '1px solid #2a4a70', color: '#c8d8f0' }}
              >
                <Download className="h-3.5 w-3.5" />
                Download QR
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
