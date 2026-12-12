import { useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useDict } from '../../lib/i18n'
import { useDesktop } from '../../lib/media'
import { cn } from '../../lib/cn'
import { PlusIcon } from '../ui/Button'
import { SectionHead } from '../ui/SectionHead'
import type { Founder } from '../../content/types'
import { MARK_VIEWBOX, BRANCH_BOTTOM, BRANCH_TOP } from '../logo/paths'

const EXPO = [0.16, 1, 0.3, 1] as const

/* Portraits dropped into src/assets/founders/<slug>.jpg|webp|png are picked up at build time. */
const PHOTOS = import.meta.glob('../../assets/founders/*.{jpg,jpeg,webp,png,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>
const photoFor = (slug: string) => Object.entries(PHOTOS).find(([k]) => k.includes(`/${slug}.`))?.[1]

/** `tight` frames a distant photograph closer on the face (the near-square cards on phones); close portraits don't need it. */
function Portrait({
  person,
  className,
  mono = 'text-[40cqw]',
  tight = false,
}: {
  person: Founder
  className?: string
  mono?: string
  tight?: boolean
}) {
  const src = photoFor(person.slug)
  if (src) {
    return (
      <img
        src={src}
        alt={person.name}
        loading="lazy"
        className={cn(
          'size-full object-cover object-[50%_30%]',
          tight && 'origin-[50%_16%] scale-[1.5]',
          className,
        )}
      />
    )
  }
  // No photograph yet: a monogram slot in the house style.
  return (
    <div className={cn('@container relative size-full overflow-hidden bg-ink-3', className)} aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(80% 60% at 20% 0%, rgb(236 235 230 / 0.10), transparent 60%), linear-gradient(180deg, #1c1c20 0%, #101012 100%)',
        }}
      />
      <svg viewBox={MARK_VIEWBOX} className="absolute -right-[18%] top-[8%] w-[85%] text-white/[0.035]" fill="currentColor">
        <path d={BRANCH_TOP} />
        <path d={BRANCH_BOTTOM} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={cn('font-serif font-medium leading-none tracking-[0.02em] text-bone/85', mono)}>
          {person.initials}
        </span>
      </div>
    </div>
  )
}

function Bio({ person, className }: { person: Founder; className?: string }) {
  const { founders: f } = useDict()
  const L = f.labels
  if (!person.career) {
    return (
      <div className={className}>
        <p className="text-lead text-muted">{L.pending}</p>
      </div>
    )
  }
  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {person.summary && <p className="font-serif text-[1.35rem] font-medium leading-snug">{person.summary}</p>}
      <div>
        <h4 className="label text-muted">{L.career}</h4>
        <ul className="mt-2.5 flex flex-col gap-2">
          {person.career.map((c) => (
            <li key={c} className="text-[1rem] leading-relaxed">
              {c}
            </li>
          ))}
        </ul>
      </div>
      {person.expertise && (
        <div>
          <h4 className="label text-muted">{L.expertise}</h4>
          <ul className="mt-3 flex flex-wrap gap-2">
            {person.expertise.map((x) => (
              <li key={x} className="rounded-[14px] border border-line px-3 py-1.5 text-[0.88rem] leading-tight">
                {x}
              </li>
            ))}
          </ul>
        </div>
      )}
      {person.qualifications && (
        <div>
          <h4 className="label text-muted">{L.qualifications}</h4>
          <ul className="mt-2.5 flex flex-col">
            {person.qualifications.map((q) => (
              <li key={q} className="flex gap-3 border-b border-line py-2 text-[0.97rem] leading-snug last:border-0">
                <span aria-hidden className="mt-[0.5em] size-[5px] shrink-0 rounded-full bg-aurora" />
                {q}
              </li>
            ))}
          </ul>
        </div>
      )}
      {person.languages && (
        <div>
          <h4 className="label text-muted">{L.languages}</h4>
          <p className="mt-2 text-[0.95rem]">{person.languages}</p>
        </div>
      )}
    </div>
  )
}

export function Founders() {
  const d = useDict()
  const desktop = useDesktop()
  return (
    <section id="fondateurs" aria-labelledby="founders-title" className="theme-light section-y relative">
      <div className="wrap">
        <SectionHead id="founders-title" title={d.founders.title} intro={d.founders.intro} />
        <div className="mt-[clamp(3rem,6vw,4.5rem)]">{desktop ? <FounderColumns /> : <FounderStack />}</div>

        <div className="mt-[clamp(4rem,8vw,6.5rem)] grid gap-5 border-t border-line pt-10 lg:grid-cols-12 lg:gap-10">
          <h3 className="text-h3 lg:col-span-4">{d.founders.network.title}</h3>
          <p className="max-w-[60ch] text-[1.05rem] leading-relaxed text-muted lg:col-span-7 lg:col-start-6">{d.founders.network.text}</p>
        </div>
      </div>
    </section>
  )
}

/* Desktop: hovering a portrait widens it and slides its profile in beside the face.
   Smooth by construction: every column is laid out once at the widest it can be;
   opening one only moves the columns (transform) and changes how much of each is
   shown (clip-path), so nothing is laid out again while it animates. */
const GAP = 12
const CLOSED = 0.75
const openGrow = (p: Founder) => (p.career ? 2.5 : 1.7)
const SWIFT = 'cubic-bezier(0.16, 1, 0.3, 1)'

function FounderColumns() {
  const d = useDict()
  const people = d.founders.people
  const [active, setActive] = useState<number | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(0)

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    setW(el.clientWidth)
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const inner = Math.max(0, W - GAP * (people.length - 1))
  const grow = people.map((p, i) => (active === null ? 1 : active === i ? openGrow(p) : CLOSED))
  const sum = grow.reduce((a, b) => a + b, 0)
  const shown = grow.map((g) => (inner * g) / sum)
  // each column's own box: as wide as it gets when it is the open one
  const full = people.map((p) => (inner * openGrow(p)) / (openGrow(p) + CLOSED * (people.length - 1)))
  let cursor = 0
  const xs = shown.map((w) => {
    const x = cursor
    cursor += w + GAP
    return x
  })

  return (
    <div
      ref={box}
      className="relative h-[clamp(560px,76vh,720px)] overflow-clip"
      onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
    >
      {W > 0 &&
        people.map((p, i) => {
          const on = active === i
          const bw = full[i]
          const face = on ? bw * 0.21 : shown[i] / 2 // where the portrait's centre sits
          return (
            <article
              key={p.slug}
              className="theme-dark group absolute left-0 top-0 h-full overflow-hidden bg-ink-3 will-change-[transform,clip-path]"
              style={{
                width: bw,
                transform: `translateX(${xs[i]}px)`,
                clipPath: `inset(0 ${Math.max(0, bw - shown[i])}px 0 0 round 22px)`,
                transition: `transform 0.9s ${SWIFT}, clip-path 0.9s ${SWIFT}`,
              }}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
              onFocusCapture={() => setActive(i)}
            >
              <div
                className="absolute inset-y-0 left-0 will-change-transform"
                style={{ width: bw, transform: `translateX(${face - bw / 2}px)`, transition: `transform 0.9s ${SWIFT}` }}
              >
                <Portrait person={p} mono="text-[clamp(4.5rem,2rem+6vw,8.5rem)]" className="absolute inset-0" />
              </div>
              {/* raking light on hover */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                style={{ background: 'linear-gradient(115deg, transparent 30%, rgb(255 255 255 / 0.06) 45%, transparent 60%)' }}
              />
              <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-0 left-0 z-[1] flex flex-col gap-2 p-7" style={{ width: on ? bw * 0.42 : shown[i] }}>
                <h3 className="font-serif text-[clamp(1.45rem,0.9rem+1vw,1.95rem)] font-medium leading-tight">
                  <button type="button" aria-expanded={on} onClick={() => setActive(on ? null : i)} className="text-left">
                    {p.name}
                  </button>
                </h3>
                <p className="label leading-relaxed text-bone/70">{p.role}</p>
              </div>
              <div
                className="absolute inset-y-0 right-0 z-[1] w-[58%] border-l border-line bg-ink/[0.96] will-change-transform"
                style={{ transform: on ? 'translateX(0)' : 'translateX(101%)', transition: `transform 0.9s ${SWIFT}` }}
                aria-hidden={!on}
              >
                <div
                  data-lenis-prevent
                  className="flex h-full flex-col overflow-y-auto p-8 pb-14 [scrollbar-width:thin] [mask-image:linear-gradient(to_bottom,#000_calc(100%-3rem),transparent)]"
                  style={{
                    opacity: on ? 1 : 0,
                    transform: on ? 'none' : 'translateY(12px)',
                    transition: `opacity 0.6s ${SWIFT}, transform 0.7s ${SWIFT}`,
                    transitionDelay: on ? '0.22s' : '0s',
                  }}
                >
                  <Bio person={p} className="my-auto" />
                </div>
              </div>
            </article>
          )
        })}
    </div>
  )
}

/* Touch: portraits in a column; a tap opens the profile underneath. */
function FounderStack() {
  const d = useDict()
  const [open, setOpen] = useState<Record<string, boolean>>({})
  return (
    <ul className="grid gap-10 sm:grid-cols-2 sm:gap-x-5">
      {d.founders.people.map((p) => {
        const on = !!open[p.slug]
        return (
          <li key={p.slug}>
            <div className="theme-dark relative aspect-[4/3.9] overflow-hidden rounded-[22px] bg-ink-3">
              <Portrait person={p} tight={p.slug === 'mody-ndiaye'} className="absolute inset-0" />
              <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-0 left-0 flex flex-col gap-1.5 p-5">
                <h3 className="font-serif text-[1.7rem] font-medium leading-tight">{p.name}</h3>
                <p className="label text-bone/70">{p.role}</p>
              </div>
            </div>
            <button
              type="button"
              aria-expanded={on}
              onClick={() => setOpen((o) => ({ ...o, [p.slug]: !o[p.slug] }))}
              className="flex min-h-14 w-full items-center justify-between border-b border-line text-left"
            >
              <span className="font-medium">{on ? d.founders.labels.close : d.founders.labels.open}</span>
              <PlusIcon open={on} className="size-4" />
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: EXPO }}
                  className="overflow-hidden"
                >
                  <Bio person={p} className="pt-6" />
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        )
      })}
    </ul>
  )
}
