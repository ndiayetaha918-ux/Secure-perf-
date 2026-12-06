import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useDict } from '../lib/i18n'
import { lockScroll, scrollToId } from '../lib/scroll'
import { useActiveSection } from '../lib/useActiveSection'
import { cn } from '../lib/cn'
import { LogoMark, type LogoMarkHandle } from './logo/LogoMark'
import { BeamButton } from './ui/BeamButton'
import { LangSwitch } from './Nav'

const EXPO = [0.16, 1, 0.3, 1] as const

/**
 * Phone navigation in the thumb zone: the mark (back to top), the section
 * you are reading with a reading-progress line, and the menu.
 */
export function MobileDock({ onSwitchLang }: { onSwitchLang: () => void }) {
  const d = useDict()
  const ids = ['top', 'cabinet', 'metiers', 'prestations', 'interlocuteurs', 'methode', 'fondateurs', 'engagements', 'contact']
  const active = useActiveSection(ids)
  const [open, setOpen] = useState(false)
  const mark = useRef<LogoMarkHandle>(null)
  const menuBtn = useRef<HTMLButtonElement>(null)
  const current = d.nav.items.find((i) => i.id === active)?.label ?? d.nav.extraLabels[active] ?? d.nav.homeLabel

  useEffect(() => {
    lockScroll(open)
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    // let the sheet start closing before the page moves
    window.setTimeout(() => scrollToId(id), 120)
  }

  return (
    <>
      <div
        className="theme-dark fixed inset-x-3 z-30 !bg-transparent motion-safe:animate-[dock-in_0.9s_1.5s_both] lg:hidden"
        style={{ bottom: 'max(12px, env(safe-area-inset-bottom))' }}
      >
        <nav
          aria-label="Navigation"
          className="relative flex h-[var(--dock-h)] items-center gap-1 rounded-full border border-white/10 bg-ink-2/95 p-1.5 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.9)]"
        >
          <span aria-hidden className="dock-progress pointer-events-none absolute inset-x-8 top-0 h-px origin-left bg-cachet" />
          <button
            type="button"
            aria-label={d.nav.top}
            onClick={() => {
              mark.current?.play({ short: true })
              scrollToId('top')
            }}
            className="grid size-[52px] shrink-0 place-items-center rounded-full text-bone active:bg-white/5"
          >
            <LogoMark ref={mark} className="w-[26px]" />
          </button>
          <button
            ref={menuBtn}
            type="button"
            aria-expanded={open}
            aria-controls="menu-sheet"
            onClick={() => setOpen(true)}
            className="flex h-[52px] min-w-0 flex-1 items-center justify-between gap-3 rounded-full pl-2 pr-4 text-left active:bg-white/5"
          >
            <span className="relative block h-6 min-w-0 flex-1 overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={current}
                  initial={{ y: '110%' }}
                  animate={{ y: '0%' }}
                  exit={{ y: '-110%' }}
                  transition={{ duration: 0.5, ease: EXPO }}
                  className="absolute inset-0 truncate font-serif text-[1.05rem] leading-6"
                >
                  {current}
                </motion.span>
              </AnimatePresence>
            </span>
            <span className="flex items-center gap-2 text-muted">
              <span className="label">{d.nav.menu}</span>
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
                <path d="M2 5.5h12M2 10.5h12" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </span>
          </button>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <MenuSheet
            active={active}
            onClose={() => {
              setOpen(false)
              menuBtn.current?.focus()
            }}
            onGo={go}
            onSwitchLang={onSwitchLang}
          />
        )}
      </AnimatePresence>
    </>
  )
}

function MenuSheet({
  active,
  onClose,
  onGo,
  onSwitchLang,
}: {
  active: string
  onClose: () => void
  onGo: (id: string) => void
  onSwitchLang: () => void
}) {
  const d = useDict()
  const first = useRef<HTMLAnchorElement>(null)
  const sheet = useRef<HTMLDivElement>(null)

  useEffect(() => {
    first.current?.focus()
    // keep Tab inside the sheet
    const trap = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !sheet.current) return
      const f = sheet.current.querySelectorAll<HTMLElement>('a, button')
      const a = f[0]
      const z = f[f.length - 1]
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault()
        z.focus()
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault()
        a.focus()
      }
    }
    window.addEventListener('keydown', trap)
    return () => window.removeEventListener('keydown', trap)
  }, [])

  return (
    <motion.div
      ref={sheet}
      id="menu-sheet"
      role="dialog"
      aria-modal="true"
      aria-label={d.nav.menu}
      className="theme-dark fixed inset-0 z-40 flex flex-col overflow-y-auto lg:hidden"
      initial={{ clipPath: 'inset(100% 0% 0% 0% round 28px)' }}
      animate={{ clipPath: 'inset(0% 0% 0% 0% round 0px)' }}
      exit={{ clipPath: 'inset(100% 0% 0% 0% round 28px)' }}
      transition={{ duration: 0.65, ease: EXPO }}
      style={{ paddingTop: 'max(16px, env(safe-area-inset-top))', paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
    >
      <div className="wrap flex h-[var(--nav-h)] items-center justify-between">
        <span className="label text-muted">{d.hero.tagline}</span>
        <button
          type="button"
          onClick={onClose}
          className="-mr-2 flex h-11 items-center gap-2 rounded-full px-3 text-[0.9rem]"
        >
          {d.nav.close}
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
            <path d="m3.5 3.5 9 9m0-9-9 9" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
      </div>
      <nav aria-label="Sections" className="wrap flex-1 pt-4">
        <ul>
          {d.nav.items.map((item, i) => (
            <motion.li
              key={item.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EXPO, delay: 0.12 + i * 0.045 }}
              className="border-b border-line"
            >
              <a
                ref={i === 0 ? first : undefined}
                href={`#${item.id}`}
                aria-current={active === item.id ? 'true' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  onGo(item.id)
                }}
                className="flex items-center justify-between py-4 font-serif text-[2.1rem] leading-tight active:text-muted"
              >
                {item.label}
                <span
                  aria-hidden
                  className={cn('size-2 bg-cachet transition-opacity', active === item.id ? 'opacity-100' : 'opacity-0')}
                />
              </a>
            </motion.li>
          ))}
        </ul>
      </nav>
      <motion.div
        className="wrap flex flex-col gap-4 pt-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <BeamButton className="w-full" onClick={() => onGo('contact')}>
          {d.nav.cta}
        </BeamButton>
        <div className="flex items-center justify-between text-muted">
          <span className="text-sm">{d.contact.details.placeValue}</span>
          <LangSwitch onSwitch={onSwitchLang} className="-mr-3" />
        </div>
      </motion.div>
    </motion.div>
  )
}
