import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useDict } from '../../lib/i18n'
import { useDesktop, useReducedMotion } from '../../lib/media'
import { scrollToId } from '../../lib/scroll'
import { cn } from '../../lib/cn'
import { ArrowIcon, PlusIcon } from '../ui/Button'
import { SectionHead } from '../ui/SectionHead'
import type { Dict } from '../../content/types'
import type { Level } from '../three/MetierObject'

const MetierObject = lazy(() => import('../three/MetierObject'))

const EXPO = [0.16, 1, 0.3, 1] as const

/** Checked once, and the probe context is released straight away. */
let webgl: boolean | null = null
function hasWebGL() {
  if (webgl !== null) return webgl
  try {
    const c = document.createElement('canvas')
    const ctx = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null
    webgl = !!ctx
    ctx?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    webgl = false
  }
  return webgl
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
        <li key={s.code} className="flex items-baseline gap-3 border-b border-line py-2.5 text-[0.95rem] leading-snug last:border-0">
          <span className="w-10 shrink-0 text-[0.82rem] font-semibold tabular tracking-[0.04em] text-muted">{s.code}</span>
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
      <SectionHead
        id="metiers-title"
        title={d.metiers.title}
        intro={d.metiers.intro}
        className="wrap pb-[clamp(3rem,6vw,5rem)] pt-[var(--section-y)]"
      />
      {desktop ? <DesktopBands mount={mount} /> : <TouchBands mount={mount} />}
    </section>
  )
}

/* ─────────── Desktop: bands that open under the pointer ───────────
   Each object lives inside its band and is scaled to the band's height,
   so nothing can spill into the next one. */
const OBJECT_SCALE = { idle: 0.72, on: 1.08, off: 0.3 } as const

function DesktopBands({ mount }: { mount: boolean }) {
  const d = useDict()
  const [active, setActive] = useState<number | null>(null)

  return (
    <div
      className="flex h-[clamp(600px,80vh,780px)] flex-col border-b border-line"
      onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
    >
      {d.metiers.items.map((m, i) => {
        const on = active === i
        const level: Level = active === null ? 'idle' : on ? 'on' : 'off'
        const grow = active === null ? 1 : on ? 2.7 : 0.62
        return (
          <article
            key={m.key}
            className="relative min-h-0 overflow-hidden border-t border-line transition-[flex-grow,background-color] duration-[800ms] ease-[var(--ease-out-expo)]"
            style={{ flexGrow: grow, flexBasis: 0, backgroundColor: on ? 'var(--color-ink-2)' : 'transparent' }}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
            onFocusCapture={() => setActive(i)}
          >
            <div className="wrap grid h-full grid-cols-12 content-start gap-x-8 py-[clamp(1.1rem,2.6vh,1.9rem)]">
              <h3 className="col-span-8">
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => setActive(on ? null : i)}
                  className="text-left font-serif text-[clamp(2.2rem,0.7rem+3vw,3.9rem)] font-medium uppercase leading-[0.98] tracking-[0.02em]"
                >
                  <span className="mr-[0.32em] transition-colors duration-500" style={{ color: on ? 'var(--fg)' : 'var(--color-steel)' }}>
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
                className="col-span-4 col-start-1 row-start-3 mt-8 flex flex-col gap-6 transition-[opacity,translate] duration-700 ease-[var(--ease-out-expo)]"
                style={{ opacity: on ? 1 : 0, translate: on ? '0 0' : '0 14px', transitionDelay: on ? '160ms' : '0ms' }}
                aria-hidden={!on}
              >
                <p className="text-lead">{m.text}</p>
                <button
                  type="button"
                  tabIndex={on ? 0 : -1}
                  onClick={() => openPractice(m.practice)}
                  className="group/link inline-flex min-h-11 items-center gap-2.5 self-start font-medium"
                >
                  <span className="link-draw">{d.metiers.link}</span>
                  <ArrowIcon className="size-4 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/link:translate-x-1" />
                </button>
              </div>
              <div
                className="col-span-4 col-start-5 row-start-3 mt-8 transition-[opacity,translate] duration-700 ease-[var(--ease-out-expo)]"
                style={{ opacity: on ? 1 : 0, translate: on ? '0 0' : '0 14px', transitionDelay: on ? '240ms' : '0ms' }}
                aria-hidden={!on}
              >
                <p className="label mb-1.5 text-muted">{d.metiers.servicesLabel}</p>
                <ServiceList item={m} />
              </div>
            </div>
            <div
              aria-hidden
              className="pointer-events-none absolute right-[calc(var(--gutter)-1rem)] top-1/2 size-[clamp(280px,25vw,370px)] transition-transform duration-[800ms] ease-[var(--ease-out-expo)]"
              style={{ transform: `translateY(-50%) scale(${OBJECT_SCALE[level]})` }}
            >
              <ObjectSlot item={m} level={level} mount={mount} className="size-full" />
            </div>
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
            <div className="wrap relative py-8">
              {/* number and object share a row, so the title keeps the full width */}
              <div className="flex items-center justify-between gap-3">
                <span
                  aria-hidden
                  className="font-serif text-[clamp(2.6rem,1.6rem+4.8vw,3.6rem)] font-medium leading-none transition-colors duration-500"
                  style={{ color: on ? 'var(--fg)' : 'var(--color-steel)' }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <ObjectSlot item={m} level={level} mount={mount} className="-my-5 -mr-2 size-[128px] shrink-0 sm:size-[160px]" />
              </div>
              <h3 className="mt-3 font-serif text-[clamp(1.95rem,1rem+4.8vw,2.9rem)] font-medium uppercase leading-[1] tracking-[0.02em]">
                {m.title}
              </h3>
              <p className="label mt-4 text-muted">{m.short}</p>
              <p className="mt-5 text-lead">{m.text}</p>
              <ul className="mt-5 flex flex-col gap-2 text-[1rem] text-muted">
                {m.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span aria-hidden className="mt-[0.62em] size-[5px] shrink-0 bg-fg/70" />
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
                    <button type="button" onClick={() => openPractice(m.practice)} className="mt-2 inline-flex min-h-12 items-center gap-2.5 font-medium">
                      <span className="link-draw">{d.metiers.link}</span>
                      <ArrowIcon className="size-4" />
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
