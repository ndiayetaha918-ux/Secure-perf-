import { Fragment, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useDict } from '../../lib/i18n'
import { prefersReducedMotion } from '../../lib/media'
import { ScrollTrigger } from '../../lib/scroll'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/** The firm: its conviction (read word by word as it scrolls in), mission, vision and values. */
export function Cabinet() {
  const d = useDict()
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const words = gsap.utils.toArray<HTMLElement>('[data-hl]')
      gsap.fromTo(
        words,
        { opacity: 0.22 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.12,
          scrollTrigger: { trigger: '[data-statement]', start: 'top 82%', end: 'bottom 45%', scrub: 0.6 },
        },
      )
    },
    { scope: root, dependencies: [d.lang], revertOnUpdate: true },
  )

  return (
    <section id="cabinet" ref={root} aria-labelledby="cabinet-title" className="theme-light relative">
      <div className="wrap py-[clamp(5.5rem,11vw,10rem)]">
        <h2 id="cabinet-title" data-statement className="text-statement max-w-[24ch] tracking-[-0.02em]">
          {d.cabinet.statement.split(' ').map((w, i) => (
            <Fragment key={`${d.lang}-${i}`}>
              <span data-hl>{w}</span>{' '}
            </Fragment>
          ))}
        </h2>

        <div className="mt-[clamp(3rem,6vw,5.5rem)] grid gap-12 lg:grid-cols-12 lg:gap-10">
          <p className="text-[1.15rem] leading-relaxed lg:col-span-5 lg:text-[1.25rem]">{d.cabinet.body}</p>
          <dl className="grid gap-8 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
            {[d.cabinet.mission, d.cabinet.vision].map((b) => (
              <div key={b.label} className="flex flex-col gap-3 border-t border-line pt-5">
                <dt className="label text-[color:var(--accent)]">{b.label}</dt>
                <dd className="leading-relaxed text-muted">{b.text}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-[clamp(4rem,8vw,7rem)]">
          <h3 className="text-h3">{d.cabinet.valuesTitle}</h3>
          <ul className="mt-8 grid gap-px overflow-hidden border-y border-line bg-[color:var(--line)] sm:grid-cols-2 lg:grid-cols-5">
            {d.cabinet.values.map((v) => (
              <li key={v.name} className="group relative flex flex-col gap-3 bg-paper px-0 py-6 sm:px-5 lg:min-h-[13rem] lg:py-7">
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-cachet transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-x-100"
                />
                <span className="font-serif text-[1.45rem] leading-tight">{v.name}</span>
                <span className="text-[0.95rem] leading-relaxed text-muted">{v.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
