import { useState } from 'react'
import { useDict } from '../../lib/i18n'
import { cn } from '../../lib/cn'
import { SectionHead } from '../ui/SectionHead'

/** The four-step method (the order matters, so the steps are numbered); hovering or tapping a step lights its rail. */
export function Method() {
  const d = useDict()
  const [lit, setLit] = useState<number | null>(null)
  return (
    <section id="methode" aria-labelledby="method-title" className="theme-dark section-y relative overflow-clip">
      <div className="wrap">
        <SectionHead id="method-title" title={d.method.title} intro={d.method.intro} />

        <ol className="mt-[clamp(3rem,6vw,5rem)] grid gap-0 md:grid-cols-2 lg:grid-cols-4" onPointerLeave={() => setLit(null)}>
          {d.method.steps.map((s, i) => (
            <li
              key={s.name}
              className="relative flex gap-5 pb-10 md:flex-col md:gap-0 md:pr-8"
              onPointerEnter={(e) => e.pointerType === 'mouse' && setLit(i)}
              onClick={() => setLit(i)}
            >
              {/* rail: vertical on phones, horizontal from tablets */}
              <div aria-hidden className="relative flex flex-col items-center md:mb-8 md:flex-row">
                {/* the lit step keeps its number plain; the aurora only rings it, like a faint shadow */}
                <span
                  className={cn(
                    'relative z-[1] grid size-11 shrink-0 place-items-center rounded-full border font-serif text-[1.15rem] font-medium text-fg transition-colors duration-500',
                    lit === i ? 'border-transparent' : 'border-line',
                  )}
                >
                  <span
                    className={cn('absolute -inset-px rounded-full bg-aurora transition-opacity duration-700', lit === i ? 'opacity-100' : 'opacity-0')}
                  />
                  <span
                    className={cn(
                      'absolute -inset-1 -z-10 rounded-full bg-aurora blur-[7px] transition-opacity duration-700',
                      lit === i ? 'opacity-25' : 'opacity-0',
                    )}
                  />
                  <span className="absolute inset-[0.5px] rounded-full bg-ink" />
                  <span className="relative">{i + 1}</span>
                </span>
                <span className="w-px flex-1 bg-line md:h-px md:w-auto md:flex-1" />
                <span
                  className={cn(
                    'absolute left-1/2 top-11 h-[calc(100%-2.75rem)] w-px origin-top -translate-x-1/2 bg-aurora transition-transform duration-700 ease-[var(--ease-out-expo)] md:left-11 md:top-1/2 md:h-px md:w-[calc(100%-2.75rem)] md:origin-left md:translate-x-0',
                    lit === i ? 'scale-100' : 'scale-0',
                  )}
                />
              </div>
              <div className="flex flex-col gap-3 pt-2 md:pt-0">
                <h3 className="font-serif text-[clamp(1.45rem,1.25rem+0.6vw,1.8rem)] font-medium leading-tight">{s.name}</h3>
                <p className="max-w-[34ch] text-[1.02rem] leading-relaxed text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-8 border-t border-line pt-10 lg:grid-cols-12 lg:gap-10">
          <h3 className="text-h3 lg:col-span-4">{d.method.standardsTitle}</h3>
          <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
            {d.method.standards.map((s) => (
              <div key={s.name} className="flex flex-col gap-2">
                <dt className="text-[1.05rem] font-semibold">{s.name}</dt>
                <dd className="text-[0.98rem] leading-relaxed text-muted">{s.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
