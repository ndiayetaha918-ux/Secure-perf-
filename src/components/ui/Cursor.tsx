import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useFinePointer, useReducedMotion } from '../../lib/media'

/**
 * Desktop-only cursor: a precise dot and a trailing ring.
 * Over links and buttons the ring opens; over elements carrying
 * data-cursor="Label" it fills and names the action.
 */
export function Cursor() {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')
  const [mode, setMode] = useState<'idle' | 'link' | 'label' | 'text'>('idle')
  const enabled = fine && !reduced

  useEffect(() => {
    if (!enabled) return
    const html = document.documentElement
    html.classList.add('has-cursor')
    const d = dot.current!
    const r = ring.current!
    gsap.set([d, r], { xPercent: -50, yPercent: -50, x: -100, y: -100 })
    const dx = gsap.quickTo(d, 'x', { duration: 0.08, ease: 'power3' })
    const dy = gsap.quickTo(d, 'y', { duration: 0.08, ease: 'power3' })
    const rx = gsap.quickTo(r, 'x', { duration: 0.42, ease: 'power3' })
    const ry = gsap.quickTo(r, 'y', { duration: 0.42, ease: 'power3' })
    let shown = false

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      if (!shown) {
        shown = true
        gsap.set([d, r], { x: e.clientX, y: e.clientY })
        gsap.to([d, r], { opacity: 1, duration: 0.3 })
      }
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
      const t = e.target as HTMLElement | null
      const labelled = t?.closest<HTMLElement>('[data-cursor]')
      if (labelled && labelled.dataset.cursor) {
        setMode('label')
        setLabel(labelled.dataset.cursor)
      } else if (t?.closest('input, textarea')) {
        setMode('text')
      } else if (t?.closest('a, button, select, label, [role="tab"]')) {
        setMode('link')
      } else {
        setMode('idle')
      }
    }
    const leave = () => {
      shown = false
      gsap.to([d, r], { opacity: 0, duration: 0.2 })
    }
    const down = () => gsap.to(r, { scale: 0.85, duration: 0.15 })
    const up = () => gsap.to(r, { scale: 1, duration: 0.3, ease: 'back.out(3)' })

    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    return () => {
      html.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
    }
  }, [enabled])

  if (!enabled) return null

  const ringSize = mode === 'label' ? 92 : mode === 'link' ? 48 : mode === 'text' ? 4 : 30
  return (
    <>
      <div
        ref={ring}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-50 flex items-center justify-center rounded-full opacity-0"
        style={{
          width: ringSize,
          height: ringSize,
          transition: 'width .35s cubic-bezier(.16,1,.3,1), height .35s cubic-bezier(.16,1,.3,1), background-color .3s, border-color .3s',
          border: `1px solid ${mode === 'label' ? 'transparent' : 'rgb(236 235 230 / 0.55)'}`,
          backgroundColor: mode === 'label' ? 'rgb(236 235 230 / 0.94)' : 'transparent',
          mixBlendMode: mode === 'label' ? 'normal' : 'difference',
        }}
      >
        <span
          className="label text-[0.62rem] text-ink transition-opacity duration-200"
          style={{ opacity: mode === 'label' ? 1 : 0, letterSpacing: '0.14em' }}
        >
          {label}
        </span>
      </div>
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-50 size-[6px] rounded-full bg-cachet opacity-0"
        style={{ transition: 'transform .2s', scale: mode === 'label' || mode === 'link' ? '0' : '1' }}
      />
    </>
  )
}
