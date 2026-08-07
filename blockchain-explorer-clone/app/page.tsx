import { getBlocks, getLatestTransactions, getBTCPrice } from '@/lib/mempool-api'
import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { BlocksTable, TransactionsTable } from '@/components/home-tables'
import { LiveUpdater } from '@/components/live-updater'

export const revalidate = 30

export default async function HomePage() {
  const [blocks, transactions, btcPrice] = await Promise.all([
    getBlocks(10),
    getLatestTransactions(10),
    getBTCPrice(),
  ])

  return (
    <>
      <Header btcPrice={btcPrice} />
      <main className="min-h-screen" style={{ backgroundColor: '#0d1b2e' }}>
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">

          {/* Live indicator bar */}
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold" style={{ color: '#c8d8f0' }}>
                Bitcoin Blockchain
              </span>
              <span className="rounded px-1.5 py-0.5 text-xs font-bold" style={{ backgroundColor: '#0a2218', border: '1px solid #1a4a2a', color: '#4caf7d' }}>
                MAINNET
              </span>
            </div>
            <LiveUpdater interval={30000} />
          </div>

          <BlocksTable blocks={blocks} btcPrice={btcPrice} />
          <TransactionsTable transactions={transactions} btcPrice={btcPrice} />

          {/* About section — matches btcscan.org footer copy */}
          <section className="mb-8">
            <h1 className="mb-4 text-2xl font-bold" style={{ color: '#c8d8f0' }}>
              Bitcoin Blockchain Explorer
            </h1>
            <div className="space-y-3 text-sm leading-relaxed" style={{ color: '#7a9bbf' }}>
              <p>
                A &quot;block explorer&quot; can be defined as an online portal that facilitates the sourcing of
                data relating to a certain blockchain. Additionally, an explorer gives useful updates regarding
                transactions happening and the addresses tied to the specified blocks. This data consists of
                details like the height of the block, timestamp of block mining, and extra details like the ID
                of transactions performed on the block, etc.
              </p>
              <p>
                A block explorer enables one to examine the transactions connected to a block. It can also be
                used to view the addresses involved with various transactions.
              </p>
              <p>
                The BTC block explorer serves as an essential instrument for anyone who wants to use the
                Bitcoin blockchain. It is possible to check Bitcoin balance, gather info about blocks as well
                as the transactions encompassed in them by using a block explorer.
              </p>
              <p>
                One example of a bitcoin transaction tracker is BTCScan&apos;s block explorer. This explorer can
                be utilized to browse data pertaining to any block on the Bitcoin blockchain.
              </p>
              <p>
                In order to gain access to info on a particular block, simply enter the block height or block
                hash into the search bar on the BTC Block Explorer homepage.
              </p>
            </div>

            <h2 className="mb-3 mt-6 text-lg font-bold" style={{ color: '#c8d8f0' }}>
              How to Use BTCScan Block Explorer
            </h2>
            <ol className="space-y-1 text-sm" style={{ color: '#7a9bbf' }}>
              <li>
                1. Enter the block height, block hash, transaction ID, or address you wish to review into
                the{' '}
                <Link href="/" style={{ color: '#6ab0ff' }} className="hover:underline">
                  search bar
                </Link>{' '}
                on the BTC Block Explorer homepage.
              </li>
            </ol>
          </section>

        </div>
      </main>
      <Footer />
    </>
  )
}
