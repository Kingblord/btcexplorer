import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import Link from 'next/link'

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex min-h-screen flex-col items-center justify-center" style={{ backgroundColor: '#0d1b2e' }}>
        <div
          className="mx-auto max-w-lg px-8 py-14 text-center"
          style={{ border: '1px solid #1e3a5f', borderRadius: '8px', backgroundColor: '#0d1f37' }}
        >
          <p className="mb-2 font-mono text-5xl font-bold" style={{ color: '#f7931a' }}>404</p>
          <h1 className="mb-3 text-xl font-bold" style={{ color: '#c8d8f0' }}>Page Not Found</h1>
          <p className="mb-8 text-sm leading-relaxed" style={{ color: '#7a9bbf' }}>
            The block, transaction, or address you&apos;re looking for could not be found on the Bitcoin network.
            Please double-check the value you searched for and try again.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-80"
            style={{ backgroundColor: '#1a3a5c', border: '1px solid #2a4a70', color: '#c8d8f0' }}
          >
            Back to Explorer
          </Link>
        </div>
      </main>
      <Footer />
    </>
  )
}
