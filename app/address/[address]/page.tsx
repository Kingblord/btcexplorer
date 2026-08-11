import { getAddress, getAddressTransactions, getBTCPrice } from '@/lib/mempool-api'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { AddressDetails } from '@/components/address-details'
import Link from 'next/link'

interface AddressPageProps {
  params: Promise<{ address: string }>
}

export async function generateMetadata({ params }: AddressPageProps) {
  const { address } = await params
  return {
    title: `Bitcoin Address ${address.substring(0, 16)}... | BTCScan`,
    description: `Bitcoin address details and transaction history for ${address}`,
  }
}

export default async function AddressPage({ params }: AddressPageProps) {
  const { address } = await params
  const [addressData, transactions, btcPrice] = await Promise.all([
    getAddress(address),
    getAddressTransactions(address),
    getBTCPrice(),
  ])

  return (
    <>
      <Header btcPrice={btcPrice} />
      <main className="min-h-screen" style={{ backgroundColor: '#0d1b2e' }}>
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          {!addressData ? (
            <div
              className="rounded-lg px-8 py-12 text-center"
              style={{ border: '1px solid #1e3a5f', backgroundColor: '#0d1f37' }}
            >
              <h1 className="mb-3 text-xl font-bold" style={{ color: '#c8d8f0' }}>
                Address Not Found
              </h1>
              <p className="mb-6 text-sm" style={{ color: '#7a9bbf' }}>
                The address &quot;{address}&quot; could not be found on the Bitcoin network.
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
            <AddressDetails
              address={address}
              data={addressData}
              transactions={transactions}
              btcPrice={btcPrice}
            />
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}
