import Link from 'next/link'

export function Footer() {
  return (
    <footer style={{ backgroundColor: '#08111f', borderTop: '1px solid #1e3a5f' }}>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              className="text-sm transition-colors hover:opacity-80"
              style={{ color: '#6ab0ff' }}
            >
              Testnet Tools &amp; Wallets
            </Link>
            <Link
              href="/"
              className="text-sm transition-colors hover:opacity-80"
              style={{ color: '#6ab0ff' }}
            >
              Pi Cycle Top Indicator
            </Link>
            <Link
              href="/"
              className="text-sm transition-colors hover:opacity-80"
              style={{ color: '#6ab0ff' }}
            >
              Transaction Speed
            </Link>
            <Link
              href="/"
              className="text-sm transition-colors hover:opacity-80"
              style={{ color: '#6ab0ff' }}
            >
              Ledger Wallets
            </Link>
            <Link
              href="/"
              className="text-sm transition-colors hover:opacity-80"
              style={{ color: '#6ab0ff' }}
            >
              200-Week Moving Average
            </Link>
          </div>

          <div className="flex flex-col items-end gap-3">
            <select
              className="rounded px-3 py-1.5 text-sm"
              style={{
                backgroundColor: '#0f2340',
                border: '1px solid #1e3a5f',
                color: '#c8d8f0',
              }}
              defaultValue="en"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="zh">中文</option>
              <option value="ja">日本語</option>
            </select>
            <p className="text-xs" style={{ color: '#4a6a8a' }}>
              &copy; {new Date().getFullYear()} Bitcoin Block Explorer.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
