'use client'

import Link from 'next/link'
import { type ReactNode } from 'react'

interface HoverLinkRowProps {
  href: string
  even: boolean
  style?: React.CSSProperties
  className?: string
  children: ReactNode
}

/**
 * A <Link> row that highlights on hover using inline style mutation.
 * Must be a Client Component because it uses onMouseEnter/onMouseLeave.
 */
export function HoverLinkRow({ href, even, style, className, children }: HoverLinkRowProps) {
  const base = even ? '#0a1a30' : '#0d1f37'

  return (
    <Link
      href={href}
      className={className}
      style={{ ...style, backgroundColor: base, textDecoration: 'none', transition: 'background-color 0.1s' }}
      onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#102038')}
      onMouseLeave={e => (e.currentTarget.style.backgroundColor = base)}
    >
      {children}
    </Link>
  )
}
