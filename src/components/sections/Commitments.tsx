import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useDict } from '../../lib/i18n'
import { prefersReducedMotion } from '../../lib/media'
import { ScrollTrigger } from '../../lib/scroll'
import { SectionHead } from '../ui/SectionHead'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/**
 * Five numbered commitments and, beside them, what the firm refuses
 * to do: each refusal is struck through as the panel arrives.
 */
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
        duration: 0.8,
        ease: 'expo.inOut',
        stagger: 0.09,
        scrollTrigger: { trigger: '[data-strike-list]', start: 'top 78%', once: true },
      })
    },
    { scope: root, dependencies: [d.lang], revertOnUpdate: true },
  )

  return (
    <section id="engagements" ref={root} aria-labelledby="commit-title" className="theme-dark section-y relative">
      <div className="wrap">
        <SectionHead id="commit-title" title={c.title} />

        <div className="mt-[clamp(3rem,6vw,4.5rem)] grid gap-12 lg:grid-cols-12 lg:gap-10">
          {/* the five commitments, numbered rows */}
          <ol className="border-t border-line lg:col-span-7">
            {c.items.map((it, i) => (
              <li key={it.name} className="grid gap-x-6 gap-y-2 border-b border-line py-7 sm:grid-cols-[3rem_minmax(0,1fr)] lg:py-8">
                <span aria-hidden className="tabular pt-1.5 text-[0.95rem] font-semibold text-steel">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex flex-col gap-2.5">
                  <h3 className="font-serif text-[clamp(1.6rem,1.3rem+0.9vw,2.2rem)] font-medium leading-tight tracking-[-0.015em]">{it.name}</h3>
                  <p className="max-w-[54ch] text-[1.06rem] leading-relaxed text-muted">{it.text}</p>
                </div>
              </li>
            ))}
          </ol>

          {/* what the firm refuses to do, struck as the panel arrives */}
          <aside className="lg:col-span-5 lg:col-start-8">
            <div className="rounded-[26px] border border-line bg-ink-2 p-7 sm:p-9 lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)]">
              <h3 className="font-serif text-[clamp(1.6rem,1.3rem+0.9vw,2.2rem)] font-medium leading-tight tracking-[-0.015em]">{c.notTitle}</h3>
              <ul data-strike-list className="mt-6 flex flex-col">
                {c.notItems.map((n) => (
                  <li key={n} className="border-b border-line py-3 last:border-0">
                    <span className="relative inline-block text-[1.08rem] font-medium leading-snug text-fg/70">
                      {n}
                      <span data-strike aria-hidden className="absolute inset-x-[-0.15em] top-[54%] h-[1.5px] bg-fg/80" />
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 border-t border-line pt-5 text-[1rem] font-medium leading-relaxed">{c.notNote}</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
