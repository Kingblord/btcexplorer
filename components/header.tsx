'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useState } from 'react'
import { Search, Menu, X, QrCode, ChevronRight, Loader } from 'lucide-react'
import { BTCPriceTicker } from '@/components/btc-price-ticker'

export function Header({ btcPrice = null }: { btcPrice?: number | null }) {
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  const doSearch = async (q: string) => {
    const query = q.trim()
    if (!query) return
    
    setIsSearching(true)
    setSearch('')
    setSearchOpen(false)
    setMenuOpen(false)

    // Simulate search processing delay for better UX
    await new Promise(resolve => setTimeout(resolve, 300))

    if (/^(bc1|[13])[a-zA-HJ-NP-Z0-9]{25,89}$/.test(query)) {
      router.push(`/address/${query}`)
      return
    }
    if (query.length === 64 && /^[a-f0-9]+$/i.test(query)) {
      router.push(/^0{4,}/.test(query) ? `/block/${query}` : `/tx/${query}`)
      return
    }
    if (/^\d+$/.test(query)) {
      router.push(`/block/${query}`)
      return
    }
    router.push(`/tx/${query}`)
    
    setIsSearching(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    doSearch(search)
  }

  const isActive = (href: string) => {
    if (href === '/' && pathname === '/') return true
    if (href !== '/' && pathname.startsWith(href)) return true
    return false
  }

  return (
    <>
      {/* ── Top bar: Logo + coin icons + hamburger ── */}
      <div style={{ backgroundColor: '#0a1525', borderBottom: '1px solid #1a2e4a' }}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-14 items-center justify-between">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
              <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 flex-shrink-0">
                <circle cx="20" cy="20" r="19" fill="#0a1525" stroke="#f7931a" strokeWidth="1.5" />
                <circle cx="20" cy="20" r="14" fill="none" stroke="#f7931a" strokeWidth="0.8" strokeDasharray="3 2" opacity="0.55" />
                <circle cx="20" cy="20" r="9" fill="none" stroke="#f7931a" strokeWidth="0.8" strokeDasharray="2 2" opacity="0.35" />
                <circle cx="20" cy="20" r="4.5" fill="#f7931a" opacity="0.9" />
                <path d="M20 5v30M5 20h30" stroke="#f7931a" strokeWidth="0.7" opacity="0.25" />
              </svg>
              <div className="flex flex-col leading-tight">
                <span className="text-base font-bold tracking-wide" style={{ color: '#c8d8f0' }}>Btcscan</span>
                <span className="text-xs" style={{ color: '#7a9bbf' }}>BTC Explorer</span>
              </div>
            </Link>

            {/* Right: BTC price + coin icons + hamburger */}
            <div className="flex items-center gap-1.5">
              <BTCPriceTicker initialPrice={btcPrice} />
              <CoinIcon src="https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/bitcoin/default.svg" alt="Bitcoin" active />
              <a href="https://ethexplorer.loopify.site" target="_blank" rel="noopener noreferrer" title="Ethereum Explorer">
                <CoinIcon src="https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/ethereum/default.svg" alt="Ethereum" />
              </a>
              <CoinIcon src="https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/monero/default.svg" alt="Monero" />
              {/* Generic "more" coin placeholder */}
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full flex-shrink-0"
                style={{ backgroundColor: '#1a2e4a' }}
                title="More"
              >
                <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                  <circle cx="10" cy="10" r="7.5" stroke="#7a9bbf" strokeWidth="1.5" />
                  <path d="M6.5 10c0-2 7 -2 7 0s-7 2-7 0" stroke="#7a9bbf" strokeWidth="1" />
                </svg>
              </div>
              <button
                onClick={() => { setMenuOpen(!menuOpen); setSearchOpen(false) }}
                className="ml-1 flex h-8 w-8 items-center justify-center rounded flex-shrink-0"
                style={{ color: '#7a9bbf' }}
                aria-label="Toggle menu"
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Nav bar: tabs + search ── */}
      <div
        className="sticky top-0 z-50"
        style={{ backgroundColor: '#0f2340', borderBottom: '1px solid #1e3a5f' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-11 items-center justify-between gap-2">

            {/* Nav tabs */}
            <nav className="flex h-full items-end gap-0 flex-shrink-0">
              <NavTab href="/" label="Dashboard" active={isActive('/')} />
              <NavTab href="/blocks" label="Blocks" active={isActive('/blocks')} />
              <NavTab href="/tx" label="Transactions" active={isActive('/tx')} />
            </nav>

            {/* Desktop search (hidden on mobile) */}
            <form
              onSubmit={handleSubmit}
              className="hidden sm:flex flex-1 max-w-xl items-center"
            >
              <div
                className="flex flex-1 items-center"
                style={{ border: '1px solid #2a4a70', borderRadius: '4px 0 0 4px', backgroundColor: '#0a1a30' }}
              >
                <input
                  type="text"
                  placeholder="Block, tx ID, or address…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full bg-transparent px-3 py-1.5 text-xs focus:outline-none placeholder:text-xs"
                  style={{ color: '#c8d8f0' }}
                />
                <button
                  type="button"
                  className="flex items-center justify-center px-2 py-1.5 flex-shrink-0"
                  style={{ color: '#7a9bbf', borderLeft: '1px solid #1e3a5f' }}
                  title="Scan QR"
                  tabIndex={-1}
                >
                  <QrCode className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="submit"
                disabled={isSearching}
                className="flex items-center justify-center px-3 py-1.5 flex-shrink-0 disabled:opacity-50"
                style={{
                  backgroundColor: '#1a3a5c',
                  border: '1px solid #2a4a70',
                  borderLeft: 'none',
                  borderRadius: '0 4px 4px 0',
                  color: '#c8d8f0',
                  cursor: isSearching ? 'not-allowed' : 'pointer',
                }}
              >
                {isSearching ? (
                  <Loader className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Search className="h-3.5 w-3.5" />
                )}
              </button>
            </form>

            {/* Mobile search toggle button */}
            <button
              onClick={() => { setSearchOpen(!searchOpen); setMenuOpen(false) }}
              className="flex sm:hidden h-8 w-8 items-center justify-center rounded flex-shrink-0"
              style={{
                backgroundColor: searchOpen ? '#1a3a5c' : 'transparent',
                border: `1px solid ${searchOpen ? '#2a4a70' : 'transparent'}`,
                color: '#c8d8f0',
              }}
              aria-label="Toggle search"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile search bar — slides down below nav */}
        {searchOpen && (
          <div
            className="sm:hidden px-4 pb-3"
            style={{ backgroundColor: '#0f2340', borderTop: '1px solid #1e3a5f' }}
          >
            <form onSubmit={handleSubmit} className="flex items-center gap-0 pt-2">
              <input
                type="text"
                placeholder="Block height, tx hash, or address…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                autoFocus
                className="flex-1 bg-transparent px-3 py-2 text-sm focus:outline-none"
                style={{
                  border: '1px solid #2a4a70',
                  borderRadius: '4px 0 0 4px',
                  backgroundColor: '#0a1a30',
                  color: '#c8d8f0',
                }}
              />
              <button
                type="submit"
                disabled={isSearching}
                className="flex items-center justify-center px-4 py-2 flex-shrink-0 text-sm font-medium gap-2 disabled:opacity-50"
                style={{
                  backgroundColor: '#f7931a',
                  border: '1px solid #f7931a',
                  borderLeft: 'none',
                  borderRadius: '0 4px 4px 0',
                  color: '#0a1525',
                  cursor: isSearching ? 'not-allowed' : 'pointer',
                }}
              >
                {isSearching ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : (
                  'Search'
                )}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile full-screen menu */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40"
          style={{ backgroundColor: '#0a1525', top: '112px' }}
        >
          <nav className="flex flex-col gap-1 px-4 py-4">
            <MobileNavLink href="/" label="Dashboard" active={isActive('/')} onClick={() => setMenuOpen(false)} />
            <MobileNavLink href="/blocks" label="Blocks" active={isActive('/blocks')} onClick={() => setMenuOpen(false)} />
            <MobileNavLink href="/tx" label="Transactions" active={isActive('/tx')} onClick={() => setMenuOpen(false)} />
          </nav>
          <div className="border-t px-4 pt-4" style={{ borderColor: '#1e3a5f' }}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: '#4a6a8a' }}>
              Search
            </p>
            <form onSubmit={handleSubmit} className="flex items-center gap-0">
              <input
                type="text"
                placeholder="Block, tx, or address…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="flex-1 px-3 py-2.5 text-sm focus:outline-none"
                style={{
                  border: '1px solid #2a4a70',
                  borderRadius: '4px 0 0 4px',
                  backgroundColor: '#0a1a30',
                  color: '#c8d8f0',
                }}
              />
              <button
                type="submit"
                disabled={isSearching}
                className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold flex-shrink-0 disabled:opacity-50"
                style={{
                  backgroundColor: '#f7931a',
                  borderRadius: '0 4px 4px 0',
                  color: '#0a1525',
                  border: '1px solid #f7931a',
                  borderLeft: 'none',
                  cursor: isSearching ? 'not-allowed' : 'pointer',
                }}
              >
                {isSearching ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Search className="h-4 w-4" />
                    Go
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

function CoinIcon({ src, alt, active }: { src: string; alt: string; active?: boolean }) {
  return (
    <div
      className="flex h-8 w-8 items-center justify-center rounded-full flex-shrink-0"
      style={{
        backgroundColor: active ? 'transparent' : '#1a2e4a',
        border: active ? '2px solid #f7931a' : '2px solid transparent',
      }}
      title={alt}
    >
      <img
        src={src}
        alt={alt}
        width={18}
        height={18}
        onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
      />
    </div>
  )
}

function NavTab({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      className="relative flex h-full items-center px-3 text-sm font-medium whitespace-nowrap"
      style={{
        color: active ? '#b0d0ff' : '#7a9bbf',
        borderBottom: active ? '2px solid #b0d0ff' : '2px solid transparent',
        marginBottom: '-1px',
        fontSize: '13px',
      }}
    >
      {label}
    </Link>
  )
}

function MobileNavLink({ href, label, active, onClick }: { href: string; label: string; active: boolean; onClick: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center justify-between rounded-lg px-4 py-3 text-base font-medium"
      style={{
        color: active ? '#b0d0ff' : '#c8d8f0',
        backgroundColor: active ? '#112542' : 'transparent',
        border: `1px solid ${active ? '#1e3a5f' : 'transparent'}`,
      }}
    >
      {label}
      <ChevronRight className="h-4 w-4" style={{ color: '#4a6a8a' }} />
    </Link>
  )
}
