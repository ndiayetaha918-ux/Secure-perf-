import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '../../lib/cn'

type Variant = 'primary' | 'quiet' | 'text'

type Props = {
  children: ReactNode
  className?: string
  variant?: Variant
  /** Arrow direction, or false for none. */
  arrow?: 'right' | 'down' | 'up' | false
} & (
  | ({ as?: 'button' } & ComponentPropsWithoutRef<'button'>)
  | ({ as: 'a' } & ComponentPropsWithoutRef<'a'>)
)

/**
 * The site's buttons. One primary per screen: a solid pill in the section's
 * foreground colour that a single band of light crosses on hover.
 */
export function Button({ children, className, variant = 'primary', arrow = 'right', as = 'button', ...rest }: Props) {
  const cls = cn('btn', `btn-${variant}`, className)
  const inner = (
    <>
      <span className={cn(variant === 'text' && 'link-draw')}>{children}</span>
      {arrow && <ArrowIcon dir={arrow} className="btn-arrow size-4 shrink-0" />}
    </>
  )
  if (as === 'a') {
    const a = rest as ComponentPropsWithoutRef<'a'>
    return (
      <a {...a} className={cls}>
        {inner}
      </a>
    )
  }
  const b = rest as ComponentPropsWithoutRef<'button'>
  return (
    <button type="button" {...b} className={cls}>
      {inner}
    </button>
  )
}

export function ArrowIcon({ className, dir = 'right' }: { className?: string; dir?: 'right' | 'down' | 'up' | 'left' }) {
  const rot = dir === 'down' ? 90 : dir === 'up' ? -90 : dir === 'left' ? 180 : 0
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden data-dir={dir} style={{ rotate: `${rot}deg` }}>
      <path d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  )
}

export function PlusIcon({ className, open = false }: { className?: string; open?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path d="M2.5 8h11" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 2.5v11"
        stroke="currentColor"
        strokeWidth="1.5"
        style={{ transformOrigin: '8px 8px', transition: 'transform .4s cubic-bezier(.16,1,.3,1)', transform: open ? 'scaleY(0)' : 'scaleY(1)' }}
      />
    </svg>
  )
}
