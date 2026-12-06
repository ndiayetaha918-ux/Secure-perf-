import { useState } from 'react'
import { useDict } from '../../lib/i18n'
import { cn } from '../../lib/cn'

/** The four-step method; hovering (or tapping) a step lights its rail. */
export function Method() {
  const d = useDict()
  const [lit, setLit] = useState<number | null>(null)
  return (
    <section id="methode" aria-labelledby="method-title" className="theme-dark relative overflow-clip">
      <div className="wrap py-[clamp(5.5rem,10vw,9rem)]">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="method-title" className="text-h2 tracking-[-0.02em] lg:col-span-6">
            {d.method.title}
          </h2>
          <p className="max-w-[52ch] leading-relaxed text-muted lg:col-span-5 lg:col-start-8">{d.method.intro}</p>
        </div>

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
                <span
                  className={cn(
                    'relative z-[1] grid size-11 shrink-0 place-items-center rounded-full border font-serif text-[1.15rem] transition-colors duration-500',
                    lit === i ? 'border-cachet bg-cachet text-white' : 'border-line bg-ink text-fg',
                  )}
                >
                  {i + 1}
                </span>
                <span className="w-px flex-1 bg-line md:h-px md:w-auto md:flex-1" />
                <span
                  className={cn(
                    'absolute left-1/2 top-11 h-[calc(100%-2.75rem)] w-px origin-top -translate-x-1/2 bg-cachet transition-transform duration-700 ease-[var(--ease-out-expo)] md:left-11 md:top-1/2 md:h-px md:w-[calc(100%-2.75rem)] md:origin-left md:translate-x-0',
                    lit === i ? 'scale-100' : 'scale-0',
                  )}
                />
              </div>
              <div className="flex flex-col gap-3 pt-2 md:pt-0">
                <h3 className="font-serif text-[1.6rem] leading-tight">{s.name}</h3>
                <p className="max-w-[34ch] leading-relaxed text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-8 border-t border-line pt-10 lg:grid-cols-12">
          <h3 className="text-h3 lg:col-span-4">{d.method.standardsTitle}</h3>
          <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
            {d.method.standards.map((s) => (
              <div key={s.name} className="flex flex-col gap-2">
                <dt className="font-medium">{s.name}</dt>
                <dd className="text-[0.95rem] leading-relaxed text-muted">{s.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
