import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'BTCScan - Bitcoin Block Explorer',
  description: 'Bitcoin Blockchain Explorer — search transactions, addresses, and blocks in real time.',
  keywords: ['bitcoin', 'blockchain', 'explorer', 'btc', 'transaction', 'address', 'block'],
  icons: {
    icon: 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/bitcoin/default.svg',
  },
  openGraph: {
    title: 'BTCScan - Bitcoin Block Explorer',
    description: 'Bitcoin Blockchain Explorer — search transactions, addresses, and blocks in real time.',
    type: 'website',
    images: [
      {
        url: 'https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/bitcoin/default.svg',
        width: 128,
        height: 128,
        alt: 'Bitcoin Logo',
      },
    ],
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0d1b2e',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} style={{ backgroundColor: '#0d1b2e' }}>
      <body className="font-sans antialiased min-h-screen" style={{ backgroundColor: '#0d1b2e', color: '#c8d8f0' }}>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
