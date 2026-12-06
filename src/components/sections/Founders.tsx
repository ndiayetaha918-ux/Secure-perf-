import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useDict } from '../../lib/i18n'
import { useDesktop } from '../../lib/media'
import { cn } from '../../lib/cn'
import { PlusIcon } from '../ui/BeamButton'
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

function Portrait({ person, shift = false, className }: { person: Founder; shift?: boolean; className?: string }) {
  const src = photoFor(person.slug)
  if (src) {
    return (
      <img
        src={src}
        alt={person.name}
        loading="lazy"
        className={cn(
          'size-full object-cover grayscale-[0.85] contrast-[1.05] transition-[object-position,filter,scale] duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.02] group-hover:grayscale-[0.4]',
          shift ? 'object-[20%_30%]' : 'object-[50%_30%]',
          className,
        )}
      />
    )
  }
  // No photograph yet: a monogram slot in the house style.
  return (
    <div className={cn('relative size-full overflow-hidden bg-ink-3', className)} aria-hidden>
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
      <div
        className="absolute inset-0 flex items-center justify-center transition-transform duration-[900ms] ease-[var(--ease-out-expo)]"
        style={{ transform: shift ? 'translateX(-29%)' : 'none' }}
      >
        <span className="font-serif text-[clamp(4.5rem,2rem+6vw,8.5rem)] leading-none tracking-[0.02em] text-bone/85 [font-variation-settings:'opsz'_60]">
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
        <p className="leading-relaxed text-muted">{L.pending}</p>
      </div>
    )
  }
  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {person.summary && <p className="font-serif text-[1.3rem] leading-snug">{person.summary}</p>}
      <div>
        <h4 className="label text-muted">{L.career}</h4>
        <ul className="mt-2.5 flex flex-col gap-2">
          {person.career.map((c) => (
            <li key={c} className="text-[0.95rem] leading-relaxed">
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
              <li key={x} className="rounded-full border border-line px-3 py-1.5 text-[0.85rem] leading-tight">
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
              <li key={q} className="flex gap-3 border-b border-line py-2 text-[0.92rem] leading-snug last:border-0">
                <span aria-hidden className="mt-[0.5em] size-[5px] shrink-0 bg-cachet" />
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
    <section id="fondateurs" aria-labelledby="founders-title" className="theme-dark relative">
      <div className="wrap py-[clamp(5.5rem,10vw,9rem)]">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 id="founders-title" className="text-h2 tracking-[-0.02em] lg:col-span-6">
            {d.founders.title}
          </h2>
          <p className="max-w-[48ch] leading-relaxed text-muted lg:col-span-5 lg:col-start-8">{d.founders.intro}</p>
        </div>
        <div className="mt-[clamp(2.5rem,5vw,4rem)]">{desktop ? <FounderColumns /> : <FounderStack />}</div>

        <div className="mt-[clamp(3.5rem,7vw,6rem)] grid gap-6 border-t border-line pt-10 lg:grid-cols-12">
          <h3 className="text-h3 lg:col-span-4">{d.founders.network.title}</h3>
          <p className="max-w-[56ch] leading-relaxed text-muted lg:col-span-7 lg:col-start-6">{d.founders.network.text}</p>
        </div>
      </div>
    </section>
  )
}

/* Desktop: hovering a portrait widens it and slides its profile in beside the face. */
function FounderColumns() {
  const d = useDict()
  const [active, setActive] = useState<number | null>(null)
  return (
    <div className="flex h-[clamp(560px,76vh,720px)] gap-3" onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}>
      {d.founders.people.map((p, i) => {
        const on = active === i
        return (
          <article
            key={p.slug}
            className="group relative min-w-0 overflow-hidden bg-ink-3 transition-[flex-grow] duration-[900ms] ease-[var(--ease-out-expo)]"
            style={{ flexGrow: active === null ? 1 : on ? (p.career ? 2.5 : 1.7) : 0.75, flexBasis: 0 }}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
            onFocusCapture={() => setActive(i)}
            data-cursor={on ? undefined : d.founders.cursor}
          >
            <Portrait person={p} shift={on} className="absolute inset-0" />
            {/* raking light on hover */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
              style={{ background: 'linear-gradient(115deg, transparent 30%, rgb(255 255 255 / 0.06) 45%, transparent 60%)' }}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />
            <div className="absolute bottom-0 left-0 z-[1] flex flex-col gap-2 p-7" style={{ maxWidth: on ? '42%' : '100%' }}>
              <h3 className="font-serif text-[clamp(1.45rem,0.9rem+1vw,1.9rem)] leading-tight">
                <button type="button" aria-expanded={on} onClick={() => setActive(on ? null : i)} className="text-left">
                  {p.name}
                </button>
              </h3>
              <p className="label leading-relaxed text-bone/70">{p.role}</p>
            </div>
            <div
              className="absolute inset-y-0 right-0 z-[1] w-[58%] border-l border-line bg-ink/[0.96] transition-transform duration-[900ms] ease-[var(--ease-out-expo)]"
              style={{ transform: on ? 'translateX(0)' : 'translateX(101%)' }}
              aria-hidden={!on}
            >
              <div
                data-lenis-prevent
                className="flex h-full flex-col overflow-y-auto p-8 transition-[opacity,translate] duration-700 ease-[var(--ease-out-expo)] [scrollbar-width:thin]"
                style={{ opacity: on ? 1 : 0, translate: on ? '0 0' : '0 12px', transitionDelay: on ? '250ms' : '0ms' }}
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
    <ul className="grid gap-10 sm:grid-cols-2">
      {d.founders.people.map((p) => {
        const on = !!open[p.slug]
        return (
          <li key={p.slug}>
            <div className="relative aspect-[4/4.4] overflow-hidden bg-ink-3">
              <Portrait person={p} className="absolute inset-0" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-0 left-0 flex flex-col gap-1.5 p-5">
                <h3 className="font-serif text-[1.7rem] leading-tight">{p.name}</h3>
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
                  transition={{ duration: 0.5, ease: EXPO }}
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
