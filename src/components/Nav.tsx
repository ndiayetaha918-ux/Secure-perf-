import { useEffect, useRef, useState } from 'react'
import { useDict } from '../lib/i18n'
import { scrollToId, ScrollTrigger } from '../lib/scroll'
import { useActiveSection } from '../lib/useActiveSection'
import { cn } from '../lib/cn'
import { LogoMark, type LogoMarkHandle } from './logo/LogoMark'
import { Button } from './ui/Button'

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('font-serif font-medium uppercase leading-none tracking-[0.1em] [font-variation-settings:"opsz"_30]', className)}>
      Secure Perf
    </span>
  )
}

export function LangSwitch({ onSwitch, className }: { onSwitch: () => void; className?: string }) {
  const d = useDict()
  return (
    <button
      type="button"
      onClick={onSwitch}
      lang={d.meta.otherLang}
      aria-label={d.meta.switchLabel}
      className={cn(
        'group relative inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-3 text-[0.8rem] font-medium tracking-[0.12em] text-muted transition-colors hover:text-fg',
        className,
      )}
    >
      <span aria-hidden className="text-fg">{d.lang.toUpperCase()}</span>
      <span aria-hidden className="h-3 w-px bg-line" />
      <span aria-hidden>{d.meta.otherLangShort}</span>
    </button>
  )
}

export function Nav({ onSwitchLang }: { onSwitchLang: () => void }) {
  const d = useDict()
  const ids = ['top', ...d.nav.items.map((i) => i.id)]
  const active = useActiveSection(ids)
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)
  const mark = useRef<LogoMarkHandle>(null)

  useEffect(() => {
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll()
        setSolid(y > 24)
        setHidden(self.direction === 1 && y > window.innerHeight * 0.6)
      },
    })
    return () => st.kill()
  }, [])

  return (
    <header
      className={cn(
        'theme-dark intro-wait fixed inset-x-0 top-0 z-20 !bg-transparent transition-transform duration-500 ease-[var(--ease-out-expo)]',
        hidden && '-translate-y-full',
      )}
    >
      <div
        aria-hidden
        className={cn(
          'absolute inset-0 border-b bg-ink transition-[opacity,border-color] duration-500',
          solid ? 'border-line opacity-100' : 'border-transparent opacity-0',
        )}
      />
      <div className="wrap relative flex h-[var(--nav-h)] items-center justify-between gap-6">
        <a
          href="#top"
          aria-label={d.nav.home}
          onClick={(e) => {
            e.preventDefault()
            scrollToId('top')
          }}
          onPointerEnter={() => mark.current?.play({ short: true })}
          className="group -ml-1 flex h-11 items-center gap-3 px-1 text-bone"
        >
          <LogoMark ref={mark} className="h-[22px] w-auto" />
          <Wordmark className="text-[0.95rem]" />
        </a>

        <nav aria-label="Sections" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {d.nav.items.map((item) => {
              const on = active === item.id
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={on ? 'true' : undefined}
                    onClick={(e) => {
                      e.preventDefault()
                      scrollToId(item.id)
                    }}
                    className={cn(
                      'relative flex h-11 items-center gap-2 px-2.5 text-[0.92rem] font-medium transition-colors xl:px-3',
                      on ? 'text-fg' : 'text-muted hover:text-fg',
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'size-[5px] rounded-full bg-aurora transition-[scale,opacity] duration-500 ease-[var(--ease-out-expo)]',
                        on ? 'scale-100 opacity-100' : 'scale-0 opacity-0',
                      )}
                    />
                    {item.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <LangSwitch onSwitch={onSwitchLang} />
          <Button
            variant="quiet"
            arrow={false}
            className="hidden !min-h-11 !px-5 !text-[0.88rem] lg:inline-flex"
            onClick={() => scrollToId('contact')}
          >
            {d.nav.cta}
          </Button>
        </div>
      </div>
    </header>
  )
}
