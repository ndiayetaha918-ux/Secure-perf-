import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useDict } from '../../lib/i18n'
import { prefersReducedMotion } from '../../lib/media'
import { ScrollTrigger } from '../../lib/scroll'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/** Ethics, then the activities the firm refuses: each one is struck through as the list arrives. */
export function Commitments() {
  const d = useDict()
  const c = d.commitments
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const lines = gsap.utils.toArray<HTMLElement>('[data-strike]')
      if (prefersReducedMotion()) {
        gsap.set(lines, { scaleX: 1 })
        return
      }
      gsap.set(lines, { scaleX: 0, transformOrigin: '0% 50%' })
      gsap.to(lines, {
        scaleX: 1,
        duration: 0.9,
        ease: 'expo.inOut',
        stagger: 0.11,
        scrollTrigger: { trigger: '[data-strike-list]', start: 'top 72%', once: true },
      })
    },
    { scope: root, dependencies: [d.lang], revertOnUpdate: true },
  )

  return (
    <section id="engagements" ref={root} aria-labelledby="commit-title" className="theme-light relative">
      <div className="wrap py-[clamp(5.5rem,10vw,9rem)]">
        <div className="grid gap-10 lg:grid-cols-12">
          <h2 id="commit-title" className="text-h2 tracking-[-0.02em] lg:col-span-4">
            {c.title}
          </h2>
          <ol className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
            {c.items.map((it, i) => (
              <li key={it.name} className="grid grid-cols-[2rem_1fr] gap-x-2 border-t border-line py-6">
                <span className="pt-1 text-[0.85rem] font-semibold tabular text-[color:var(--accent)]">{i + 1}</span>
                <div className="flex flex-col gap-2">
                  <h3 className="font-serif text-[1.4rem] leading-tight">{it.name}</h3>
                  <p className="text-[0.97rem] leading-relaxed text-muted">{it.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-[clamp(4rem,8vw,7rem)] grid gap-8 border-t border-line pt-10 lg:grid-cols-12">
          <h3 className="text-h3 lg:col-span-4">{c.notTitle}</h3>
          <div className="lg:col-span-8">
            <ul data-strike-list className="flex flex-wrap gap-x-7 gap-y-1">
              {c.notItems.map((n) => (
                <li key={n} className="relative font-serif text-[clamp(1.6rem,1.1rem+1.9vw,2.9rem)] leading-[1.25] text-muted">
                  {n}
                  <span
                    data-strike
                    aria-hidden
                    className="absolute left-[-0.08em] right-[-0.08em] top-[54%] h-[2px] bg-cachet"
                  />
                </li>
              ))}
            </ul>
            <p className="mt-8 text-muted">{c.notNote}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
