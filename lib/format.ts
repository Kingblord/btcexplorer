/**
 * Format satoshis as BTC with 8 decimal places.
 */
export function formatBTC(satoshis: number): string {
  const btc = satoshis / 100_000_000
  return btc.toFixed(8)
}

/**
 * Format satoshis as a locale string with "sat" suffix.
 */
export function formatSatoshis(satoshis: number): string {
  return `${satoshis.toLocaleString()} sat`
}

/**
 * Format a Unix timestamp as "YYYY-MM-DD HH:MM:SS" — matching btcscan.org exactly.
 */
export function formatDateTime(timestamp: number | undefined): string {
  if (!timestamp) return 'Pending'
  const d = new Date(timestamp * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ` +
    `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`
  )
}

/**
 * Relative time from a Unix timestamp, e.g. "3m ago".
 */
export function formatRelativeTime(timestamp: number | undefined): string {
  if (!timestamp) return 'Pending'
  const diff = Date.now() - timestamp * 1000
  const s = Math.floor(diff / 1000)
  const m = Math.floor(s / 60)
  const h = Math.floor(m / 60)
  const d = Math.floor(h / 24)
  if (d > 0) return `${d}d ago`
  if (h > 0) return `${h}h ago`
  if (m > 0) return `${m}m ago`
  return `${s}s ago`
}

/**
 * Shorten a txid to first+last characters with ellipsis.
 */
export function formatTxid(txid: string, chars = 12): string {
  if (txid.length <= chars * 2) return txid
  return `${txid.substring(0, chars)}...${txid.substring(txid.length - chars)}`
}

/**
 * Shorten an address for display.
 */
export function truncateAddress(address: string, chars = 10): string {
  if (address.length <= chars * 2) return address
  return `${address.substring(0, chars)}...${address.substring(address.length - chars)}`
}

/**
 * Derive address type label from the address prefix.
 */
export function getAddressType(address: string): string {
  if (address.startsWith('bc1p')) return 'Taproot (P2TR)'
  if (address.startsWith('bc1q')) return 'Native SegWit (P2WPKH)'
  if (address.startsWith('3')) return 'Pay-to-Script-Hash (P2SH)'
  if (address.startsWith('1')) return 'Legacy (P2PKH)'
  return 'Unknown'
}

/**
 * Format file size in KB.
 */
export function formatKB(bytes: number): string {
  return (bytes / 1000).toFixed(3)
}

/**
 * Calculate virtual size from weight.
 */
export function calcVsize(weight: number): number {
  return Math.ceil(weight / 4)
}

/**
 * Calculate fee rate (sat/vB).
 */
export function calcFeeRate(fee: number, vsize: number): string {
  if (vsize === 0 || fee <= 0) return '—'
  return `${(fee / vsize).toFixed(1)} sat/vB`
}

/**
 * Convert satoshis to a USD string given the current BTC price.
 * Returns null if price is unavailable.
 */
export function formatUSD(satoshis: number, btcPrice: number | null): string | null {
  if (!btcPrice || btcPrice <= 0) return null
  const usd = (satoshis / 100_000_000) * btcPrice
  if (usd < 0.01) return '< $0.01'
  if (usd >= 1_000_000_000) return `$${(usd / 1_000_000_000).toFixed(3)}B`
  if (usd >= 1_000_000) return `$${(usd / 1_000_000).toFixed(2)}M`
  if (usd >= 1_000) return `$${usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  return `$${usd.toFixed(2)}`
}

/**
 * Format the BTC price itself as a USD string.
 */
export function formatBTCPrice(price: number): string {
  return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}
