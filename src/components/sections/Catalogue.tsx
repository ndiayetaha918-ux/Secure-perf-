import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useDict } from '../../lib/i18n'
import { cn } from '../../lib/cn'
import { PlusIcon } from '../ui/BeamButton'
import type { Practice } from '../../content/types'

const EXPO = [0.16, 1, 0.3, 1] as const

export function Catalogue() {
  const d = useDict()
  const c = d.catalogue
  const [code, setCode] = useState(c.practices[0].code)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const strip = useRef<HTMLDivElement>(null)
  const practice = c.practices.find((p) => p.code === code) ?? c.practices[0]

  // Métiers bands can open a practice directly.
  useEffect(() => {
    const on = (e: Event) => {
      const next = (e as CustomEvent<string>).detail
      if (c.practices.some((p) => p.code === next)) setCode(next)
    }
    window.addEventListener('sp:practice', on)
    return () => window.removeEventListener('sp:practice', on)
  }, [c.practices])

  // Keep the chosen chip in view on phones.
  useEffect(() => {
    const i = c.practices.findIndex((p) => p.code === code)
    const el = tabs.current[i]
    const s = strip.current
    if (el && s && s.scrollWidth > s.clientWidth) {
      s.scrollTo({ left: el.offsetLeft - 20, behavior: 'smooth' })
    }
  }, [code, c.practices])

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = c.practices.length
    let j = -1
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = (i + 1) % n
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = (i - 1 + n) % n
    if (e.key === 'Home') j = 0
    if (e.key === 'End') j = n - 1
    if (j >= 0) {
      e.preventDefault()
      setCode(c.practices[j].code)
      tabs.current[j]?.focus()
    }
  }

  return (
    <section id="prestations" aria-labelledby="catalogue-title" className="theme-light relative">
      <div className="wrap pb-[clamp(4rem,8vw,7rem)] pt-[clamp(5.5rem,10vw,9rem)]">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="catalogue-title" className="text-h2 tracking-[-0.02em] lg:col-span-6">
            {c.title}
          </h2>
          <p className="max-w-[52ch] leading-relaxed text-muted lg:col-span-5 lg:col-start-8">{c.intro}</p>
        </div>

        <div className="mt-[clamp(2.5rem,5vw,4.5rem)] grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* practice list: a vertical tab list on desktop, a swipeable strip on phones */}
          <div className="min-w-0 lg:col-span-4">
            <div className="min-w-0 lg:sticky lg:top-[calc(var(--nav-h)+2rem)]">
              <div
                ref={strip}
                role="tablist"
                aria-label={c.labels.practices}
                aria-orientation="vertical"
                className="-mx-[var(--gutter)] flex snap-x snap-mandatory gap-2 overflow-x-auto px-[var(--gutter)] pb-2 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:p-0 lg:pb-0"
              >
                {c.practices.map((p, i) => {
                  const on = p.code === code
                  return (
                    <button
                      key={p.code}
                      ref={(el) => {
                        tabs.current[i] = el
                      }}
                      role="tab"
                      id={`tab-${p.code}`}
                      aria-selected={on}
                      aria-controls="practice-panel"
                      tabIndex={on ? 0 : -1}
                      onClick={() => setCode(p.code)}
                      onKeyDown={(e) => onKey(e, i)}
                      className={cn(
                        'group relative flex shrink-0 snap-start items-center gap-3 rounded-full border px-4 py-2.5 text-left transition-colors lg:rounded-none lg:border-0 lg:border-t lg:px-0 lg:py-4',
                        on ? 'border-ink bg-ink text-bone lg:bg-transparent lg:text-fg' : 'border-line text-muted hover:text-fg',
                        'lg:border-line',
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          'hidden size-[7px] shrink-0 bg-cachet transition-[scale] duration-500 ease-[var(--ease-out-expo)] lg:block',
                          on ? 'scale-100' : 'scale-0',
                        )}
                      />
                      <span className="w-7 shrink-0 text-[0.78rem] font-semibold tabular tracking-[0.06em] lg:w-8">{p.code}</span>
                      <span className="whitespace-nowrap text-[0.95rem] lg:whitespace-normal lg:font-serif lg:text-[1.35rem] lg:leading-tight">
                        {p.name}
                      </span>
                    </button>
                  )
                })}
              </div>
              <p className="mt-8 hidden border-t border-line pt-5 text-[0.95rem] text-muted lg:block">{c.quote}</p>
            </div>
          </div>

          <div
            id="practice-panel"
            role="tabpanel"
            aria-labelledby={`tab-${practice.code}`}
            className="min-h-[24rem] min-w-0 lg:col-span-8"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${d.lang}-${practice.code}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: EXPO }}
              >
                <PracticePanel practice={practice} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <p className="mt-10 border-t border-line pt-5 text-[0.95rem] text-muted lg:hidden">{c.quote}</p>

        <Packs />
      </div>
    </section>
  )
}

function PracticePanel({ practice }: { practice: Practice }) {
  const d = useDict()
  const c = d.catalogue
  const [open, setOpen] = useState<string | null>(null)
  return (
    <div>
      <p className="max-w-[40ch] font-serif text-[clamp(1.3rem,1.05rem+0.9vw,1.75rem)] leading-snug">{practice.summary}</p>
      <ul className="mt-8 border-b border-line">
        {practice.services.map((s) => {
          const on = open === s.code
          return (
            <li key={s.code} className="border-t border-line">
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`svc-${s.code}`}
                onClick={() => setOpen(on ? null : s.code)}
                className="group grid w-full grid-cols-[3rem_1fr_auto] items-baseline gap-x-4 gap-y-1 py-5 text-left sm:grid-cols-[3.5rem_1fr_9rem_auto]"
              >
                <span className="text-[0.85rem] font-semibold tabular text-[color:var(--accent)]">{s.code}</span>
                <span className="text-[1.05rem] leading-snug transition-colors group-hover:text-[color:var(--accent)] sm:text-[1.12rem]">
                  {s.title}
                </span>
                <span className="col-start-2 text-[0.88rem] text-muted sm:col-start-3 sm:row-start-1 sm:text-right">{s.duration}</span>
                <PlusIcon open={on} className="col-start-3 row-start-1 size-4 self-center sm:col-start-4" />
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div
                    id={`svc-${s.code}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.45, ease: EXPO }}
                    className="overflow-hidden"
                  >
                    <dl className="grid gap-5 pb-7 pl-[4rem] sm:grid-cols-[1fr_1.6fr] sm:pl-[4.5rem]">
                      <div>
                        <dt className="label text-muted">{c.labels.audience}</dt>
                        <dd className="mt-2 leading-relaxed">{s.audience}</dd>
                      </div>
                      <div>
                        <dt className="label text-muted">{c.labels.deliverables}</dt>
                        <dd className="mt-2 leading-relaxed">{s.deliverables}</dd>
                      </div>
                    </dl>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          )
        })}
      </ul>
      {practice.note && <p className="mt-6 max-w-[54ch] text-[0.95rem] leading-relaxed text-muted">{practice.note}</p>}
      {practice.code === 'RC' && <Modules />}
    </div>
  )
}

function Modules() {
  const { catalogue: c } = useDict()
  return (
    <div className="mt-14">
      <h3 className="text-h3">{c.modulesTitle}</h3>
      <p className="mt-3 max-w-[56ch] text-[0.95rem] leading-relaxed text-muted">{c.modulesNote}</p>
      <ol className="mt-6 grid border-t border-line sm:grid-cols-2 sm:gap-x-8">
        {c.modules.map((m, i) => (
          <li key={m.title} className="grid grid-cols-[2rem_1fr] gap-x-3 border-b border-line py-4">
            <span className="pt-0.5 text-[0.85rem] font-semibold tabular text-[color:var(--accent)]">{i + 1}</span>
            <div>
              <p className="leading-snug">{m.title}</p>
              <p className="mt-1 text-[0.85rem] text-muted">
                {m.duration} · {m.audience}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Packs() {
  const { catalogue: c } = useDict()
  return (
    <div className="mt-[clamp(4rem,8vw,6.5rem)]">
      <h3 className="text-h3">{c.packsTitle}</h3>
      <ul className="mt-8 grid border-t border-line md:grid-cols-2 lg:grid-cols-4">
        {c.packs.map((p) => (
          <li
            key={p.name}
            className="group relative flex flex-col gap-3 border-b border-line py-6 md:px-5 md:max-lg:[&:nth-child(odd)]:pl-0 lg:border-b-0 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0"
          >
            <span
              aria-hidden
              className="absolute left-0 right-0 top-[-1px] h-[2px] origin-left scale-x-0 bg-cachet transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-x-100"
            />
            <span className="font-serif text-[1.3rem] leading-tight">{p.name}</span>
            <span className="text-[0.95rem] leading-relaxed text-muted">{p.content}</span>
            <span className="mt-auto pt-2 text-[0.85rem] font-medium tabular">{p.duration}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
