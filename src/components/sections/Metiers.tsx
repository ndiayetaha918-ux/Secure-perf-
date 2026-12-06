import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useDict } from '../../lib/i18n'
import { useDesktop, useReducedMotion } from '../../lib/media'
import { scrollToId } from '../../lib/scroll'
import { cn } from '../../lib/cn'
import { ArrowIcon, PlusIcon } from '../ui/BeamButton'
import type { Dict } from '../../content/types'
import type { Level } from '../three/MetierObject'

const MetierObject = lazy(() => import('../three/MetierObject'))

const EXPO = [0.16, 1, 0.3, 1] as const

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export function openPractice(code: string) {
  window.dispatchEvent(new CustomEvent('sp:practice', { detail: code }))
  scrollToId('prestations')
}

type Item = Dict['metiers']['items'][number]

/** A chrome object, or a still metal disc where WebGL is missing. */
function ObjectSlot({ item, level, mount, className }: { item: Item; level: Level; mount: boolean; className?: string }) {
  const reduced = useReducedMotion()
  const gl = useMemo(() => hasWebGL(), [])
  const fallback = (
    <div className={cn('grid place-items-center', className)}>
      <div
        className="aspect-square w-1/2 rounded-full"
        style={{ background: 'radial-gradient(circle at 35% 30%, #fff, #a9a9ae 30%, #2b2b30 62%, #0b0b0c 75%), #111' }}
      />
    </div>
  )
  if (!gl) return fallback
  if (!mount) return <div className={className} />
  return (
    <Suspense fallback={<div className={className} />}>
      <MetierObject kind={item.key} level={level} still={reduced} className={className} />
    </Suspense>
  )
}

function ServiceList({ item, className }: { item: Item; className?: string }) {
  return (
    <ul className={cn('flex flex-col', className)}>
      {item.services.map((s) => (
        <li key={s.code} className="flex gap-4 border-b border-line py-2.5 text-[0.92rem] leading-snug last:border-0">
          <span className="w-9 shrink-0 font-medium tabular text-cachet">{s.code}</span>
          <span className="text-fg/90">{s.label}</span>
        </li>
      ))}
    </ul>
  )
}

export function Metiers() {
  const d = useDict()
  const desktop = useDesktop()
  const section = useRef<HTMLElement>(null)
  const [mount, setMount] = useState(false)

  // Load the 3D code only as the section approaches.
  useEffect(() => {
    const el = section.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setMount(true)
          io.disconnect()
        }
      },
      { rootMargin: '900px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section id="metiers" ref={section} aria-labelledby="metiers-title" className="theme-dark relative overflow-clip">
      <div className="wrap grid gap-6 pb-10 pt-[clamp(5.5rem,10vw,9rem)] lg:grid-cols-12 lg:items-end lg:pb-14">
        <h2 id="metiers-title" className="text-h2 tracking-[-0.02em] lg:col-span-6">
          {d.metiers.title}
        </h2>
        <p className="max-w-[48ch] leading-relaxed text-muted lg:col-span-5 lg:col-start-8">{d.metiers.intro}</p>
      </div>
      {desktop ? <DesktopBands mount={mount} /> : <TouchBands mount={mount} />}
    </section>
  )
}

/* ─────────── Desktop: bands that open under the pointer ─────────── */
function DesktopBands({ mount }: { mount: boolean }) {
  const d = useDict()
  const [active, setActive] = useState<number | null>(null)

  return (
    <div
      className="flex h-[clamp(620px,82vh,800px)] flex-col border-b border-line"
      onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
    >
      {d.metiers.items.map((m, i) => {
        const on = active === i
        const level: Level = active === null ? 'idle' : on ? 'on' : 'off'
        const grow = active === null ? 1 : on ? 2.6 : 0.72
        return (
          <article
            key={m.key}
            className="relative min-h-0 transition-[flex-grow] duration-[900ms] ease-[var(--ease-out-expo)]"
            style={{ flexGrow: grow, flexBasis: 0 }}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
            onFocusCapture={() => setActive(i)}
            data-cursor={on ? undefined : d.metiers.cursor}
          >
            <div className={cn('light-line absolute inset-x-0 top-0 z-[1]', on && 'is-lit')} />
            {/* glow behind the object */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 transition-opacity duration-700"
              style={{
                opacity: on ? 1 : 0,
                background: 'radial-gradient(40% 70% at 82% 50%, rgb(224 69 43 / 0.10), transparent 70%)',
              }}
            />
            <div className="absolute inset-0 overflow-hidden">
              <div className="wrap grid h-full grid-cols-12 content-start gap-x-8 py-[clamp(1rem,2.4vh,1.75rem)]">
                <h3 className="col-span-8">
                  <button
                    type="button"
                    aria-expanded={on}
                    onClick={() => setActive(on ? null : i)}
                    className="text-left font-serif text-[clamp(2.1rem,0.55rem+3.05vw,3.9rem)] uppercase leading-[0.98] tracking-[0.03em] [font-variation-settings:'opsz'_60]"
                  >
                    <span className="mr-[0.35em] text-muted transition-colors duration-500" style={{ color: on ? 'var(--color-cachet)' : undefined }}>
                      {i + 1}.
                    </span>
                    {m.title}
                  </button>
                </h3>
                <p
                  className="label col-span-8 mt-3 text-muted transition-opacity duration-500"
                  style={{ opacity: level === 'off' ? 0 : 1 }}
                >
                  {m.short}
                </p>
                <div
                  className="col-span-5 mt-7 flex flex-col gap-6 transition-[opacity,translate] duration-700 ease-[var(--ease-out-expo)]"
                  style={{ opacity: on ? 1 : 0, translate: on ? '0 0' : '0 16px', transitionDelay: on ? '180ms' : '0ms' }}
                  aria-hidden={!on}
                >
                  <p className="max-w-[46ch] text-[1.05rem] leading-relaxed">{m.text}</p>
                  <button
                    type="button"
                    tabIndex={on ? 0 : -1}
                    onClick={() => openPractice(m.practice)}
                    className="ghost-btn self-start"
                  >
                    <span className="link-draw">{d.metiers.link}</span>
                    <ArrowIcon className="arrow size-4" />
                  </button>
                </div>
                <div
                  className="col-span-3 mt-7 transition-[opacity,translate] duration-700 ease-[var(--ease-out-expo)]"
                  style={{ opacity: on ? 1 : 0, translate: on ? '0 0' : '0 16px', transitionDelay: on ? '260ms' : '0ms' }}
                  aria-hidden={!on}
                >
                  <p className="label mb-2 text-muted">{d.metiers.servicesLabel}</p>
                  <ServiceList item={m} />
                </div>
              </div>
            </div>
            <ObjectSlot
              item={m}
              level={level}
              mount={mount}
              className="pointer-events-none absolute right-[calc(var(--gutter)-1.5rem)] top-1/2 z-[2] size-[clamp(250px,25vw,380px)] -translate-y-1/2"
            />
          </article>
        )
      })}
    </div>
  )
}

/* ─────────── Touch: each band unrolls as it reaches the middle of the screen ─────────── */
function TouchBands({ mount }: { mount: boolean }) {
  const d = useDict()
  const [active, setActive] = useState(-1)
  const [open, setOpen] = useState<Record<number, boolean>>({})
  const refs = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
        }
      },
      { rootMargin: '-42% 0px -42% 0px' },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <ol className="border-b border-line">
      {d.metiers.items.map((m, i) => {
        const on = active === i
        const level: Level = active === -1 ? 'idle' : on ? 'on' : 'off'
        return (
          <li
            key={m.key}
            ref={(el) => {
              refs.current[i] = el
            }}
            data-index={i}
            className="relative border-t border-line"
            onClick={() => setActive(i)}
          >
            {/* the band itself, unrolling from the left */}
            <div
              aria-hidden
              className="absolute inset-0 origin-left bg-ink-3 transition-transform duration-[1100ms] ease-[var(--ease-out-expo)]"
              style={{ transform: on ? 'scaleX(1)' : 'scaleX(0)' }}
            />
            <div className={cn('light-line absolute inset-x-0 top-0', on && 'is-lit')} />
            <div className="wrap relative py-8">
              <div className="flex items-start justify-between gap-3">
                <h3 className="pt-2 font-serif text-[clamp(1.9rem,1rem+4.6vw,2.8rem)] uppercase leading-[1] tracking-[0.03em]">
                  <span
                    className="mr-[0.3em] transition-colors duration-500"
                    style={{ color: on ? 'var(--color-cachet)' : 'var(--muted)' }}
                  >
                    {i + 1}.
                  </span>
                  {m.title}
                </h3>
                <ObjectSlot item={m} level={level} mount={mount} className="-my-6 -mr-2 size-[136px] shrink-0 sm:size-[170px]" />
              </div>
              <p className="label mt-4 text-muted">{m.short}</p>
              <p className="mt-5 text-[1.02rem] leading-relaxed">{m.text}</p>
              <ul className="mt-5 flex flex-col gap-1.5 text-[0.95rem] text-muted">
                {m.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span aria-hidden className="mt-[0.6em] size-[5px] shrink-0 bg-cachet" />
                    {p}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                aria-expanded={!!open[i]}
                onClick={(e) => {
                  e.stopPropagation()
                  setOpen((o) => ({ ...o, [i]: !o[i] }))
                }}
                className="mt-7 flex min-h-12 w-full items-center justify-between border-t border-line pt-4 text-left"
              >
                <span className="font-medium">{d.metiers.servicesLabel}</span>
                <PlusIcon open={!!open[i]} className="size-4" />
              </button>
              <AnimatePresence initial={false}>
                {open[i] && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.5, ease: EXPO }}
                    className="overflow-hidden"
                  >
                    <ServiceList item={m} className="pt-2" />
                    <button type="button" onClick={() => openPractice(m.practice)} className="ghost-btn mt-2">
                      <span className="link-draw">{d.metiers.link}</span>
                      <ArrowIcon className="arrow size-4" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
