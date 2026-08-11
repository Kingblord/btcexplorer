const MEMPOOL_API = 'https://mempool.space/api'

async function apiFetch<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${MEMPOOL_API}${path}`, {
      next: { revalidate: 30 },
      headers: { 'Accept': 'application/json' },
    })
    if (!res.ok) return null
    return res.json() as Promise<T>
  } catch {
    return null
  }
}

export interface MempoolBlock {
  id: string
  height: number
  version: number
  timestamp: number
  tx_count: number
  size: number
  weight: number
  bits: number
  difficulty: number
  mediantime: number
  nonce: number
  previousblockhash: string
  merkle_root: string
}

export interface Input {
  txid: string
  vout: number
  scriptsig: string
  scriptsig_asm: string
  sequence: number
  witness?: string[]
  is_coinbase: boolean
  prevout?: {
    scriptpubkey: string
    scriptpubkey_asm: string
    scriptpubkey_type: string
    scriptpubkey_address?: string
    value: number
  }
}

export interface Output {
  scriptpubkey: string
  scriptpubkey_asm: string
  scriptpubkey_type: string
  scriptpubkey_address?: string
  value: number
}

export interface Transaction {
  txid: string
  version: number
  locktime: number
  vin: Input[]
  vout: Output[]
  size: number
  weight: number
  fee?: number
  status: {
    confirmed: boolean
    block_height?: number
    block_hash?: string
    block_time?: number
  }
}

export interface Address {
  address: string
  chain_stats: {
    funded_txo_count: number
    funded_txo_sum: number
    spent_txo_count: number
    spent_txo_sum: number
    tx_count: number
  }
  mempool_stats: {
    funded_txo_count: number
    funded_txo_sum: number
    spent_txo_count: number
    spent_txo_sum: number
    tx_count: number
  }
}

export interface AddressTransactions {
  txid: string
  version: number
  locktime: number
  fee?: number
  size: number
  weight: number
  vin: Input[]
  vout: Output[]
  status: {
    confirmed: boolean
    block_height?: number
    block_hash?: string
    block_time?: number
  }
}

export async function getBlocks(limit = 10): Promise<MempoolBlock[]> {
  const data = await apiFetch<MempoolBlock[]>('/v1/blocks')
  if (!data) return []
  return data.slice(0, limit)
}

export async function getBlock(hashOrHeight: string): Promise<MempoolBlock | null> {
  // If it's a number, first resolve to hash
  if (/^\d+$/.test(hashOrHeight)) {
    const hash = await apiFetch<string>(`/block-height/${hashOrHeight}`)
    if (!hash) return null
    return apiFetch<MempoolBlock>(`/block/${hash}`)
  }
  return apiFetch<MempoolBlock>(`/block/${hashOrHeight}`)
}

// Local pinned transactions — checked before hitting the network
import localTxData from '@/data/tx.json'

const LOCAL_TXS: Record<string, Transaction> = {
  [localTxData.txid]: localTxData as unknown as Transaction,
}

export async function getTransaction(txid: string): Promise<Transaction | null> {
  // 1. Check local pinned data first
  if (LOCAL_TXS[txid]) return LOCAL_TXS[txid]
  // 2. Fall through to live Mempool API
  return apiFetch<Transaction>(`/tx/${txid}`)
}

export async function getAddress(address: string): Promise<Address | null> {
  return apiFetch<Address>(`/address/${address}`)
}

export async function getAddressTransactions(address: string): Promise<AddressTransactions[]> {
  const data = await apiFetch<AddressTransactions[]>(`/address/${address}/txs`)
  return data ?? []
}

export async function getLatestTransactions(limit = 10): Promise<Transaction[]> {
  // Use latest confirmed block transactions — they always have full prevout data
  const blocks = await getBlocks(1)
  if (blocks.length === 0) return []
  const txs = await apiFetch<Transaction[]>(`/block/${blocks[0].id}/txs`)
  if (!txs) return []
  // Skip coinbase (index 0) and return the next `limit` txs
  return txs.slice(1, limit + 1)
}

export async function getBlockTransactions(blockHash: string): Promise<Transaction[]> {
  const data = await apiFetch<Transaction[]>(`/block/${blockHash}/txs`)
  return data ?? []
}

export async function getBTCPrice(): Promise<number | null> {
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd',
      { next: { revalidate: 60 }, headers: { 'Accept': 'application/json' } }
    )
    if (!res.ok) return null
    const data = await res.json()
    return data?.bitcoin?.usd ?? null
  } catch {
    return null
  }
}

export interface MempoolStats {
  count: number
  vsize: number
  total_fee: number
  fee_histogram: number[][]
}

export async function getMempoolStats(): Promise<MempoolStats | null> {
  return apiFetch<MempoolStats>('/mempool')
}

export interface FeeEstimates {
  fastestFee: number
  halfHourFee: number
  hourFee: number
  economyFee: number
  minimumFee: number
}

export async function getFeeEstimates(): Promise<FeeEstimates | null> {
  return apiFetch<FeeEstimates>('/v1/fees/recommended')
}
