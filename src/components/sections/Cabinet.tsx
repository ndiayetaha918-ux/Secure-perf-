import { Fragment, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useDict } from '../../lib/i18n'
import { prefersReducedMotion } from '../../lib/media'
import { ScrollTrigger } from '../../lib/scroll'
import { cn } from '../../lib/cn'
import { LightLeak } from '../ui/LightLeak'
import { ObjectSlot, useNear } from '../three/ObjectSlot'
import type { ObjectKind } from '../three/MetierObject'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/**
 * The firm: its conviction, centred and read word by word as it scrolls in;
 * mission and vision as two dark cards, each with its own live metal object
 * (a target struck by an arrow, an eye), an aurora contour and a light leak;
 * then five values.
 */
export function Cabinet() {
  const d = useDict()
  const c = d.cabinet
  const root = useRef<HTMLElement>(null)
  const [hot, setHot] = useState<number | null>(null)
  const [lit, setLit] = useState<number | null>(null)
  const cardsRef = useRef<HTMLDivElement>(null)
  const mount = useNear(cardsRef)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const words = gsap.utils.toArray<HTMLElement>('[data-hl]')
      gsap.fromTo(
        words,
        { opacity: 0.24 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.12,
          scrollTrigger: { trigger: '[data-statement]', start: 'top 82%', end: 'bottom 50%', scrub: 0.6 },
        },
      )
      // the two cards rise and tip upright as they arrive, then lose their transform (sharp text)
      gsap.from('[data-mv]', {
        y: 70,
        rotationX: 16,
        transformPerspective: 1400,
        transformOrigin: '50% 100%',
        opacity: 0,
        duration: 1.3,
        ease: 'expo.out',
        stagger: 0.14,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '[data-mv-grid]', start: 'top 82%', once: true },
      })
    },
    { scope: root, dependencies: [d.lang], revertOnUpdate: true },
  )

  const cards: { label: string; text: string; kind: ObjectKind }[] = [
    { ...c.mission, kind: 'mission' },
    { ...c.vision, kind: 'vision' },
  ]

  return (
    <section id="cabinet" ref={root} aria-labelledby="cabinet-title" className="theme-light section-y relative">
      <div className="wrap">
        {/* The conviction, on one axis: the statement, a short aurora rule, the explanation. */}
        <div className="mx-auto flex max-w-[64rem] flex-col items-center text-center">
          <h2 id="cabinet-title" data-statement className="text-statement max-w-[22ch] text-balance tracking-[-0.025em]">
            {c.statement.split(' ').map((w, i) => (
              <Fragment key={`${d.lang}-${i}`}>
                <span data-hl>{w}</span>{' '}
              </Fragment>
            ))}
          </h2>
          <span aria-hidden className="mt-9 h-[2px] w-16 rounded-full bg-aurora lg:mt-12" />
          <p className="mt-9 max-w-[54ch] text-pretty text-lead text-fg/75 lg:mt-12">{c.body}</p>
        </div>

        {/* Mission and vision: two cards, each with its live object */}
        <div ref={cardsRef} data-mv-grid className="mt-[clamp(4rem,8vw,7rem)] grid gap-6 md:grid-cols-2 lg:gap-7">
          {cards.map((card, i) => (
            <MissionCard key={card.kind} card={card} lit={lit === i} mount={mount} onLight={(on) => setLit(on ? i : null)} />
          ))}
        </div>

        {/* Five values: the names carry the weight */}
        <div className="mt-[clamp(5rem,10vw,9rem)]">
          <h3 className="text-h3">{c.valuesTitle}</h3>
          <dl className="mt-8 border-t border-line" onPointerLeave={() => setHot(null)}>
            {c.values.map((v, i) => (
              <div
                key={v.name}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setHot(i)}
                className={cn(
                  'grid gap-2 border-b border-line py-6 transition-opacity duration-500 sm:py-7 md:grid-cols-12 md:items-baseline md:gap-10',
                  hot !== null && hot !== i && 'opacity-35',
                )}
              >
                <dt className="font-serif text-[clamp(2.1rem,1.2rem+2.9vw,4.1rem)] font-medium leading-[1.02] tracking-[-0.025em] md:col-span-6">{v.name}</dt>
                <dd className="max-w-[42ch] text-lead text-fg/75 md:col-span-6 lg:col-span-5 lg:col-start-8">{v.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

/**
 * A dark card on the light page, ringed with a fine aurora line and resting on a
 * soft aurora shadow (the text itself never takes colour). Under a mouse it tilts
 * a few degrees toward the pointer and its object comes forward.
 */
function MissionCard({
  card,
  lit,
  mount,
  onLight,
}: {
  card: { label: string; text: string; kind: ObjectKind }
  lit: boolean
  mount: boolean
  onLight: (on: boolean) => void
}) {
  const face = useRef<HTMLDivElement>(null)
  const frame = useRef(0)

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      if (face.current) face.current.style.transform = `perspective(1400px) rotateX(${(-y * 3.5).toFixed(2)}deg) rotateY(${(x * 4.5).toFixed(2)}deg)`
    })
  }
  const rest = () => {
    cancelAnimationFrame(frame.current)
    if (face.current) face.current.style.transform = ''
    onLight(false)
  }

  return (
    <article
      data-mv
      className="group relative"
      onPointerEnter={(e) => e.pointerType === 'mouse' && onLight(true)}
      onPointerMove={tilt}
      onPointerLeave={rest}
    >
      <div ref={face} className="relative transition-transform duration-700 ease-[var(--ease-out-expo)] will-change-transform">
        {/* the aurora: a soft shadow beneath and a hairline around, both outside the card */}
        <span
          aria-hidden
          className={cn(
            'absolute inset-x-[7%] -bottom-4 top-[35%] -z-10 rounded-[36px] bg-aurora blur-[28px] transition-opacity duration-700',
            lit ? 'opacity-50' : 'opacity-[0.28]',
          )}
        />
        <span
          aria-hidden
          className={cn('absolute -inset-[1.5px] rounded-[29.5px] bg-aurora transition-opacity duration-700', lit ? 'opacity-100' : 'opacity-70')}
        />
        <div className="theme-dark relative isolate flex min-h-[23rem] flex-col overflow-hidden rounded-[28px] bg-[#111113] p-7 sm:min-h-[26rem] sm:p-9 lg:min-h-[29rem] lg:p-11">
          <LightLeak on={lit} x={72} rest={0.6} className="-z-10" />
          <ObjectSlot
            kind={card.kind}
            level={lit ? 'on' : 'idle'}
            mount={mount}
            className="pointer-events-none absolute -right-8 -top-8 -z-10 size-[min(74%,28rem)] sm:-right-8 sm:-top-6"
          />
          <h3 className="font-serif text-[clamp(2.2rem,1.6rem+1.8vw,3.3rem)] font-medium leading-none tracking-[-0.02em]">{card.label}</h3>
          <p className="relative mt-auto max-w-[34ch] pt-24 text-lead text-fg/90">{card.text}</p>
        </div>
      </div>
    </article>
  )
}
