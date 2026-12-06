import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useMotionValueEvent } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useDict } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/media'
import { fill } from '../../lib/text'
import { cn } from '../../lib/cn'
import { SectionHead } from '../ui/SectionHead'
import { buildOffers } from '../offers/data'
import { poseFor, ringOffset, type RingGeometry } from '../offers/ringLayout'
import { useRing } from '../offers/useRing'
import { OfferCard } from '../offers/OfferCard'

const AUTOPLAY_EVERY = 4200 // ms between turns
const RESUME_AFTER = 6000 // ms of calm before autoplay resumes

/**
 * Packaged offers and engagement models on a ring that turns in depth.
 * Everything (arrows, drag, keys, clicks, autoplay) drives one rotation value.
 */
export function Offers() {
  const d = useDict()
  const o = d.offers
  const offers = useMemo(() => buildOffers(d), [d])
  const n = offers.length
  const reduced = useReducedMotion()
  const ring = useRing({ count: n, reduced })
  const { rotation } = ring

  const stage = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const blur = useRef<SVGFEGaussianBlurElement>(null)
  const geo = useRef<RingGeometry & { px: number }>({ radius: 500, stepDeg: 34, px: 300 })
  const [front, setFront] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [visible, setVisible] = useState(false)

  /* Write every card's pose from the rotation (no React render per frame). */
  const paint = () => {
    const r = rotation.get()
    const g = geo.current
    for (let i = 0; i < n; i++) {
      const el = cards.current[i]
      if (!el) continue
      const p = poseFor(ringOffset(i, r, n), g)
      el.style.transform = p.transform
      el.style.opacity = String(p.opacity)
      el.style.zIndex = String(p.zIndex)
      el.style.visibility = p.hidden ? 'hidden' : 'visible'
    }
    // A light sideways blur, only while the ring moves fast.
    const v = Math.abs(rotation.getVelocity())
    const b = reduced ? 0 : Math.min(4.5, Math.max(0, (v - 4.2) * 1.2))
    if (blur.current) blur.current.setAttribute('stdDeviation', `${b.toFixed(2)} 0`)
    if (stage.current) stage.current.style.filter = b > 0.15 ? 'url(#ring-blur)' : 'none'
    const f = ((Math.round(r) % n) + n) % n
    setFront((prev) => (prev === f ? prev : f))
  }

  useMotionValueEvent(rotation, 'change', paint)
  useMotionValueEvent(rotation, 'animationComplete', () => {
    if (stage.current) stage.current.style.filter = 'none'
  })

  /* Ring size follows the card size: wide and airy on desktop, tighter on phones. */
  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const measure = () => {
      const w = cards.current[0]?.offsetWidth ?? 340
      const phone = window.innerWidth < 640
      geo.current = { radius: w * (phone ? 1.08 : 1.42), stepDeg: phone ? 40 : 34, px: w * (phone ? 0.75 : 0.8) }
      paint()
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n])

  /* Autoplay: only on screen, never while someone is reading or handling it. */
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const paused = reduced || !visible || hovered || focused
  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible' || ring.isDragging()) return
      if (ring.idleFor() < RESUME_AFTER) return
      ring.step(1, false)
    }, AUTOPLAY_EVERY)
    return () => window.clearInterval(id)
  }, [paused, ring])

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') ring.step(1)
    else if (e.key === 'ArrowLeft') ring.step(-1)
    else return
    e.preventDefault()
  }

  return (
    <section id="offres" aria-labelledby="offers-title" className="theme-dark section-y relative overflow-clip">
      <svg aria-hidden className="absolute size-0">
        <filter id="ring-blur" x="-10%" y="0" width="120%" height="100%">
          <feGaussianBlur ref={blur} stdDeviation="0 0" />
        </filter>
      </svg>

      <div className="wrap">
        <SectionHead id="offers-title" title={o.title} intro={o.intro} />
      </div>

      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={o.controls.region}
        tabIndex={0}
        onKeyDown={onKey}
        onFocus={() => setFocused(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocused(false)}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        className="relative mt-[clamp(3rem,6vw,4.5rem)] outline-none focus-visible:[&>[data-stage]]:outline focus-visible:[&>[data-stage]]:outline-1 focus-visible:[&>[data-stage]]:outline-offset-8 focus-visible:[&>[data-stage]]:outline-white/30"
      >
        <div
          ref={stage}
          data-stage
          className="relative mx-auto h-[27.5rem] w-[min(82vw,23rem)] cursor-grab touch-pan-y select-none active:cursor-grabbing sm:h-[29rem] sm:w-[23.5rem]"
          style={{ perspective: '1600px' }}
          onPointerDown={(e) => ring.bind.onPointerDown(e, geo.current.px)}
          onPointerMove={ring.bind.onPointerMove}
          onPointerUp={ring.bind.onPointerUp}
          onPointerCancel={ring.bind.onPointerCancel}
          onClickCapture={ring.bind.onClickCapture}
        >
          {offers.map((offer, i) => {
            const isFront = i === front
            return (
              <div
                key={offer.id}
                ref={(el) => {
                  cards.current[i] = el
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={fill(o.controls.slide, { i: i + 1, n })}
                aria-hidden={!isFront}
                className="absolute inset-0 will-change-transform"
                style={{ transformOrigin: '50% 50%' }}
              >
                <OfferCard offer={offer} inert={!isFront} />
                {!isFront && (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={`${o.controls.goTo} : ${offer.title}`}
                    onClick={() => ring.goTo(i)}
                    className="absolute inset-0 rounded-[28px]"
                  />
                )}
              </div>
            )
          })}
        </div>

        {/* controls */}
        <div className="wrap mt-9 flex items-center justify-center gap-5">
          <button type="button" className="btn-round" aria-label={o.controls.prev} onClick={() => ring.step(-1)}>
            <ChevronLeft aria-hidden className="size-5" strokeWidth={1.5} />
          </button>
          <p className="min-w-[9.5rem] text-center" aria-live={paused ? 'polite' : 'off'}>
            <span className="block text-[0.95rem] font-semibold tabular">{fill(o.controls.slide, { i: front + 1, n })}</span>
            <span className="block text-[0.85rem] text-muted">{offers[front].kind === 'pack' ? o.kinds.pack : o.kinds.formule}</span>
          </p>
          <button type="button" className="btn-round" aria-label={o.controls.next} onClick={() => ring.step(1)}>
            <ChevronRight aria-hidden className="size-5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className="wrap">
        <p className={cn('mx-auto mt-12 max-w-[52ch] text-center text-[0.95rem] leading-relaxed text-muted')}>{o.note}</p>
      </div>
    </section>
  )
}
