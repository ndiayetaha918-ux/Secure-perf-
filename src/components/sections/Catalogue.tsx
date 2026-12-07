import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Info } from 'lucide-react'
import { useDict } from '../../lib/i18n'
import { useDesktop } from '../../lib/media'
import { cn } from '../../lib/cn'
import { fill, splitList } from '../../lib/text'
import { PlusIcon } from '../ui/Button'
import { SectionHead } from '../ui/SectionHead'
import type { Practice, Service } from '../../content/types'

const EXPO = [0.16, 1, 0.3, 1] as const


/**
 * The catalogue reads in three steps: a practice, one of its services,
 * then what the client receives. Nothing is shown before it is asked for.
 */
export function Catalogue() {
  const d = useDict()
  const c = d.catalogue
  const desktop = useDesktop()
  const [code, setCode] = useState(c.practices[0].code)
  const [svc, setSvc] = useState<string | null>(c.practices[0].services[0].code)
  const practice = c.practices.find((p) => p.code === code) ?? c.practices[0]

  const choose = (p: Practice, openFirst = desktop) => {
    setCode(p.code)
    setSvc(openFirst ? p.services[0].code : null)
  }

  // Métiers bands can open a practice directly.
  useEffect(() => {
    const on = (e: Event) => {
      const p = c.practices.find((x) => x.code === (e as CustomEvent<string>).detail)
      if (p) choose(p, true)
    }
    window.addEventListener('sp:practice', on)
    return () => window.removeEventListener('sp:practice', on)
  })

  return (
    <section id="prestations" aria-labelledby="catalogue-title" className="theme-light section-y relative">
      <div className="wrap">
        <SectionHead id="catalogue-title" title={c.title} intro={c.intro} />

        <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-10 lg:grid-cols-12 lg:gap-6">
          {/* 1 · practice */}
          <div className="lg:col-span-3">
            <Step n={1} label={c.labels.steps[0]} />
            <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-1 lg:gap-1">
              {c.practices.map((p) => {
                const on = p.code === code
                return (
                  <li key={p.code} className="min-w-0">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => choose(p)}
                      className={cn(
                        'flex h-full w-full flex-col gap-1 rounded-2xl border px-4 py-3.5 text-left transition-colors duration-300',
                        on ? 'border-ink bg-ink text-bone' : 'border-line hover:border-fg/40 lg:border-transparent lg:hover:border-transparent lg:hover:bg-fg/[0.05]',
                      )}
                    >
                      <span className="flex items-baseline gap-2.5">
                        <span className={cn('text-[0.78rem] font-semibold tabular tracking-[0.06em]', on ? 'text-bone/70' : 'text-muted')}>{p.code}</span>
                        <span className="font-serif text-[1.08rem] font-medium leading-tight lg:text-[1.2rem]">{p.name}</span>
                      </span>
                      <span className={cn('hidden pl-[calc(0.78rem*2.4)] text-[0.85rem] lg:block', on ? 'text-bone/65' : 'text-muted')}>
                        {fill(c.labels.count, { n: p.services.length })}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* 2 · service (and, on phones, 3 · detail inside it) */}
          <div className="min-w-0 lg:col-span-4">
            <Step n={2} label={c.labels.steps[1]} />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${d.lang}-${practice.code}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.3, ease: EXPO }}
              >
                <p className="mb-5 max-w-[42ch] text-[1.02rem] leading-relaxed text-muted">{practice.summary}</p>
                <ul className="border-t border-line lg:border-0">
                  {practice.services.map((s) => {
                    const on = svc === s.code
                    return (
                      <li key={s.code} className="border-b border-line lg:border-0">
                        <button
                          type="button"
                          aria-expanded={desktop ? undefined : on}
                          aria-pressed={desktop ? on : undefined}
                          aria-controls={desktop ? 'service-detail' : `svc-${s.code}`}
                          onClick={() => setSvc(on && !desktop ? null : s.code)}
                          className={cn(
                            'grid w-full grid-cols-[2.6rem_1fr_auto] items-baseline gap-x-3 gap-y-1 py-4 text-left transition-colors duration-300 lg:rounded-xl lg:px-4 lg:py-3.5',
                            desktop && (on ? 'bg-fg/[0.07]' : 'hover:bg-fg/[0.04]'),
                          )}
                        >
                          <span className="text-[0.8rem] font-semibold tabular tracking-[0.04em] text-muted">{s.code}</span>
                          <span className="text-[1.02rem] font-medium leading-snug">{s.title}</span>
                          {desktop ? (
                            <span
                              aria-hidden
                              className={cn('size-2 self-center rounded-full bg-aurora transition-opacity duration-300', on ? 'opacity-100' : 'opacity-0')}
                            />
                          ) : (
                            <PlusIcon open={on} className="size-4 self-center" />
                          )}
                          <span className="col-start-2 text-[0.88rem] text-muted">{s.duration}</span>
                        </button>
                        {!desktop && (
                          <AnimatePresence initial={false}>
                            {on && (
                              <motion.div
                                id={`svc-${s.code}`}
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.42, ease: EXPO }}
                                className="overflow-hidden"
                              >
                                <div className="pb-6">
                                  <Detail service={s} />
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        )}
                      </li>
                    )
                  })}
                </ul>
                {practice.note && (
                  <p className="mt-6 flex max-w-[48ch] gap-3 text-[0.92rem] leading-relaxed text-muted">
                    <Info aria-hidden className="mt-[0.2em] size-4 shrink-0" strokeWidth={1.6} />
                    {practice.note}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* 3 · detail (desktop) */}
          {desktop && (
            <div className="lg:col-span-5">
              <Step n={3} label={c.labels.steps[2]} />
              <div className="lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)]">
                <AnimatePresence mode="wait" initial={false}>
                  {(() => {
                    const s = practice.services.find((x) => x.code === svc) ?? practice.services[0]
                    return (
                      <motion.div
                        key={`${d.lang}-${s.code}`}
                        id="service-detail"
                        aria-live="polite"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.32, ease: EXPO }}
                      >
                        <Detail service={s} card />
                      </motion.div>
                    )
                  })()}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function Step({ n, label }: { n: number; label: string }) {
  return (
    <p className="mb-5 flex items-center gap-3 text-[0.95rem] font-semibold">
      <span aria-hidden className="grid size-7 place-items-center rounded-full border border-fg/30 text-[0.78rem] tabular">
        {n}
      </span>
      {label}
    </p>
  )
}

/** What the client receives: duration, audience, deliverables (and the modules for training sessions). */
function Detail({ service: s, card = false }: { service: Service; card?: boolean }) {
  const { catalogue: c } = useDict()
  const [modules, setModules] = useState(false)
  return (
    <div className={cn(card && 'theme-dark rounded-[26px] p-8 xl:p-10')}>
      {card && (
        <>
          <p className="text-[0.82rem] font-semibold tabular tracking-[0.06em] text-muted">{s.code}</p>
          <h3 className="mt-3 font-serif text-[clamp(1.5rem,1.2rem+0.8vw,2rem)] font-medium leading-tight tracking-[-0.01em]">{s.title}</h3>
        </>
      )}
      <dl className={cn('grid gap-6', card && 'mt-8 border-t border-line pt-7')}>
        <div className="grid grid-cols-[7.5rem_1fr] items-baseline gap-4">
          <dt className="label text-muted">{c.labels.duration}</dt>
          <dd className="text-[1.15rem] font-medium">{s.duration}</dd>
        </div>
        <div className="grid gap-3 sm:grid-cols-[7.5rem_1fr] sm:items-baseline sm:gap-4">
          <dt className="label text-muted">{c.labels.audience}</dt>
          <dd>
            <ul className="flex flex-wrap gap-1.5">
              {splitList(s.audience).map((a) => (
                <li key={a} className="rounded-full border border-line px-3 py-1 text-[0.88rem] leading-snug">
                  {a}
                </li>
              ))}
            </ul>
          </dd>
        </div>
        <div className="grid gap-3 sm:grid-cols-[7.5rem_1fr] sm:gap-4">
          <dt className="label pt-1 text-muted">{c.labels.deliverables}</dt>
          <dd>
            <ul className="flex flex-col">
              {splitList(s.deliverables).map((x) => (
                <li key={x} className="flex gap-3 border-b border-line py-2.5 text-[1rem] leading-snug first:pt-0 last:border-0">
                  <span aria-hidden className="mt-[0.5em] size-[5px] shrink-0 rounded-full bg-aurora" />
                  {x}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
      {s.code === 'RC2' && (
        <div className="mt-7 border-t border-line pt-5">
          <button
            type="button"
            aria-expanded={modules}
            onClick={() => setModules((m) => !m)}
            className="flex min-h-11 w-full items-center justify-between gap-4 text-left font-medium"
          >
            {c.labels.modules}
            <PlusIcon open={modules} className="size-4" />
          </button>
          <AnimatePresence initial={false}>
            {modules && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.42, ease: EXPO }}
                className="overflow-hidden"
              >
                <p className="pt-2 text-[0.92rem] leading-relaxed text-muted">{c.modulesNote}</p>
                <ol className="mt-3 flex flex-col">
                  {c.modules.map((m, i) => (
                    <li key={m.title} className="grid grid-cols-[1.8rem_1fr] gap-x-2 border-b border-line py-2.5 last:border-0">
                      <span className="pt-0.5 text-[0.8rem] font-semibold tabular text-muted">{i + 1}</span>
                      <span>
                        <span className="block text-[0.97rem] leading-snug">{m.title}</span>
                        <span className="mt-0.5 block text-[0.84rem] text-muted">
                          {m.duration} · {m.audience}
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
