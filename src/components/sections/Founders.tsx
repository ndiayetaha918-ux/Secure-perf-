import { useState } from 'react'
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

function Portrait({ person, className }: { person: Founder; className?: string }) {
  const src = photoFor(person.slug)
  if (src) {
    return (
      <img
        src={src}
        alt={person.name}
        loading="lazy"
        className={cn(
          'size-full object-cover object-[50%_30%] grayscale contrast-[1.05]',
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
        <span className="font-serif text-[40cqw] font-medium leading-none tracking-[0.02em] text-bone/85">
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
              <li key={x} className="rounded-full border border-line px-3 py-1.5 text-[0.88rem] leading-tight">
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
        <div className="mt-[clamp(3rem,6vw,4.5rem)]">{desktop ? <FounderPanel /> : <FounderStack />}</div>

        <div className="mt-[clamp(4rem,8vw,6.5rem)] grid gap-5 border-t border-line pt-10 lg:grid-cols-12 lg:gap-10">
          <h3 className="text-h3 lg:col-span-4">{d.founders.network.title}</h3>
          <p className="max-w-[60ch] text-[1.05rem] leading-relaxed text-muted lg:col-span-7 lg:col-start-6">{d.founders.network.text}</p>
        </div>
      </div>
    </section>
  )
}

/* Desktop: three portraits; hovering one brings its profile into the panel beside them.
   Only opacity and transforms change, and all profiles share one grid cell so the
   section never changes height. */
function FounderPanel() {
  const d = useDict()
  const [active, setActive] = useState(0)
  return (
    <div className="grid grid-cols-12 gap-10">
      <ul className="sticky top-[calc(var(--nav-h)+1.5rem)] col-span-7 grid grid-cols-3 gap-3 self-start">
        {d.founders.people.map((p, i) => {
          const on = active === i
          return (
            <li key={p.slug}>
              <button
                type="button"
                aria-pressed={on}
                aria-controls="founder-profile"
                onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className="group block w-full text-left"
              >
                <span
                  className={cn(
                    'relative block aspect-[3/4] overflow-hidden rounded-[22px] bg-ink-3 transition-opacity duration-500',
                    on ? 'opacity-100' : 'opacity-55 group-hover:opacity-80',
                  )}
                >
                  <Portrait person={p} className={cn('absolute inset-0 transition-transform duration-[900ms] ease-[var(--ease-out-expo)]', on && 'scale-[1.03]')} />
                </span>
                <span className="mt-4 block font-serif text-[1.35rem] font-medium leading-tight">{p.name}</span>
                <span className="mt-1 block text-[0.92rem] leading-snug text-muted">{p.role}</span>
                <span
                  aria-hidden
                  className={cn(
                    'mt-3 block h-[2px] origin-left bg-aurora transition-transform duration-700 ease-[var(--ease-out-expo)]',
                    on ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
              </button>
            </li>
          )
        })}
      </ul>
      <div id="founder-profile" aria-live="polite" className="col-span-5 grid">
        {d.founders.people.map((p, i) => {
          const on = active === i
          return (
            <div
              key={p.slug}
              aria-hidden={!on}
              className="[grid-area:1/1] transition-[opacity,translate] duration-500 ease-[var(--ease-out-expo)]"
              style={{ opacity: on ? 1 : 0, translate: on ? '0 0' : '0 10px', visibility: on ? 'visible' : 'hidden' }}
            >
              <p className="font-serif text-[2rem] font-medium leading-tight tracking-[-0.01em]">{p.name}</p>
              <p className="mt-1 text-muted">{p.role}</p>
              <Bio person={p} className="mt-7 border-t border-line pt-7" />
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* Touch: portraits in a column; a tap opens the profile underneath. */
function FounderStack() {
  const d = useDict()
  const [open, setOpen] = useState<Record<string, boolean>>({})
  return (
    <ul className="grid gap-8 sm:grid-cols-2 sm:gap-x-6">
      {d.founders.people.map((p) => {
        const on = !!open[p.slug]
        return (
          <li key={p.slug}>
            <div className="flex items-center gap-5">
              <div className="relative aspect-[3/4] w-[5.5rem] shrink-0 overflow-hidden rounded-[16px] bg-ink-3 sm:w-28">
                <Portrait person={p} className="absolute inset-0" />
              </div>
              <div>
                <h3 className="font-serif text-[1.55rem] font-medium leading-tight">{p.name}</h3>
                <p className="mt-1 text-muted">{p.role}</p>
              </div>
            </div>
            <button
              type="button"
              aria-expanded={on}
              onClick={() => setOpen((o) => ({ ...o, [p.slug]: !o[p.slug] }))}
              className="mt-3 flex min-h-12 w-full items-center justify-between border-y border-line text-left font-medium"
            >
              {on ? d.founders.labels.close : d.founders.labels.open}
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
