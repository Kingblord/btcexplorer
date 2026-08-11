import { getTransaction, getBTCPrice } from '@/lib/mempool-api'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { TxDetails } from '@/components/tx-details'
import Link from 'next/link'

interface TxPageProps {
  params: Promise<{ txid: string }>
}

export async function generateMetadata({ params }: TxPageProps) {
  const { txid } = await params
  return {
    title: `Bitcoin Transaction ${txid.substring(0, 16)}... | BTCScan`,
    description: `Bitcoin transaction details for ${txid}`,
  }
}

export default async function TxPage({ params }: TxPageProps) {
  const { txid } = await params
  const [tx, btcPrice] = await Promise.all([
    getTransaction(txid),
    getBTCPrice(),
  ])

  return (
    <>
      <Header btcPrice={btcPrice} />
      <main className="min-h-screen" style={{ backgroundColor: '#0d1b2e' }}>
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          {!tx ? (
            <div
              className="rounded-lg px-8 py-12 text-center"
              style={{ border: '1px solid #1e3a5f', backgroundColor: '#0d1f37' }}
            >
              <h1 className="mb-3 text-xl font-bold" style={{ color: '#c8d8f0' }}>
                Transaction Not Found
              </h1>
              <p className="mb-6 text-sm" style={{ color: '#7a9bbf' }}>
                The transaction &quot;{txid}&quot; could not be found on the Bitcoin network.
              </p>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded px-4 py-2 text-sm font-semibold transition-colors hover:opacity-80"
                style={{ backgroundColor: '#1a3a5c', border: '1px solid #2a4a70', color: '#c8d8f0' }}
              >
                Back to Explorer
              </Link>
            </div>
          ) : (
            <TxDetails tx={tx} btcPrice={btcPrice} />
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
