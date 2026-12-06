import type { ComponentPropsWithoutRef, PointerEvent, ReactNode } from 'react'
import { cn } from '../../lib/cn'

type Props = {
  children: ReactNode
  className?: string
  icon?: ReactNode
} & (
  | ({ as?: 'button' } & ComponentPropsWithoutRef<'button'>)
  | ({ as: 'a' } & ComponentPropsWithoutRef<'a'>)
)

/** The primary action: a dark pill with a light running round its edge. */
export function BeamButton({ children, className, icon, as = 'button', ...rest }: Props) {
  const onMove = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  const inner = (
    <>
      <span className="beam" aria-hidden />
      <span className="relative">{children}</span>
      {icon ?? <ArrowIcon className="relative size-4" />}
    </>
  )
  if (as === 'a') {
    const a = rest as ComponentPropsWithoutRef<'a'>
    return (
      <a {...a} onPointerMove={onMove} className={cn('beam-btn', className)}>
        {inner}
      </a>
    )
  }
  const b = rest as ComponentPropsWithoutRef<'button'>
  return (
    <button type="button" {...b} onPointerMove={onMove} className={cn('beam-btn', className)}>
      {inner}
    </button>
  )
}

export function ArrowIcon({ className, dir = 'right' }: { className?: string; dir?: 'right' | 'down' | 'up' }) {
  const rot = dir === 'down' ? 90 : dir === 'up' ? -90 : 0
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden style={{ rotate: `${rot}deg` }}>
      <path d="M2.5 8h10.5M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  )
}

export function PlusIcon({ className, open = false }: { className?: string; open?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path d="M2.5 8h11" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 2.5v11"
        stroke="currentColor"
        strokeWidth="1.4"
        style={{ transformOrigin: '8px 8px', transition: 'transform .4s cubic-bezier(.16,1,.3,1)', transform: open ? 'scaleY(0)' : 'scaleY(1)' }}
      />
    </svg>
  )
}
