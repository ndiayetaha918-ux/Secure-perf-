import { Fragment, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useDict } from '../../lib/i18n'
import { prefersReducedMotion } from '../../lib/media'
import { ScrollTrigger } from '../../lib/scroll'
import { cn } from '../../lib/cn'
import missionIcon from '../../assets/icons/mission.webp'
import visionIcon from '../../assets/icons/vision.webp'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/** The firm: its conviction (read word by word as it scrolls in), mission and vision, five values. */
export function Cabinet() {
  const d = useDict()
  const c = d.cabinet
  const root = useRef<HTMLElement>(null)
  const [hot, setHot] = useState<number | null>(null)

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
    },
    { scope: root, dependencies: [d.lang], revertOnUpdate: true },
  )

  const cards = [
    { ...c.mission, icon: missionIcon },
    { ...c.vision, icon: visionIcon },
  ]

  return (
    <section id="cabinet" ref={root} aria-labelledby="cabinet-title" className="theme-light section-y relative">
      <div className="wrap">
        <h2 id="cabinet-title" data-statement className="text-statement max-w-[23ch] tracking-[-0.025em]">
          {c.statement.split(' ').map((w, i) => (
            <Fragment key={`${d.lang}-${i}`}>
              <span data-hl>{w}</span>{' '}
            </Fragment>
          ))}
        </h2>

        <div className="mt-10 grid lg:mt-14 lg:grid-cols-12">
          <p className="max-w-[46ch] text-lead lg:col-span-6 lg:col-start-7">{c.body}</p>
        </div>

        {/* Mission and vision: two cards, each with its object */}
        <div className="mt-[clamp(3.5rem,7vw,6rem)] grid gap-4 md:grid-cols-2 lg:gap-5">
          {cards.map((card) => (
            <article
              key={card.label}
              className="theme-dark group relative isolate flex min-h-[21rem] flex-col overflow-hidden rounded-[28px] p-7 sm:min-h-[24rem] sm:p-9 lg:min-h-[27rem] lg:p-11"
            >
              <div
                aria-hidden
                className="absolute inset-0 -z-10"
                style={{ background: 'radial-gradient(70% 60% at 85% 12%, rgb(236 235 230 / 0.07), transparent 70%), #111113' }}
              />
              <img
                src={card.icon}
                alt=""
                width={600}
                height={600}
                loading="lazy"
                decoding="async"
                className="pointer-events-none absolute -right-3 -top-8 -z-10 w-[min(58%,20rem)] select-none transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:-translate-y-1.5 group-hover:scale-[1.03] sm:-right-4 sm:-top-6"
              />
              <h3 className="font-serif text-[clamp(2.2rem,1.6rem+1.8vw,3.3rem)] font-medium leading-none tracking-[-0.02em]">{card.label}</h3>
              <p className="mt-auto max-w-[34ch] pt-16 text-lead text-fg/90">{card.text}</p>
            </article>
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
