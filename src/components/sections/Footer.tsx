import { useRef } from 'react'
import { useDict } from '../../lib/i18n'
import { scrollToId } from '../../lib/scroll'
import { LogoMark, type LogoMarkHandle } from '../logo/LogoMark'
import { LangSwitch } from '../Nav'
import { ArrowIcon } from '../ui/Button'

export function Footer({ onSwitchLang }: { onSwitchLang: () => void }) {
  const d = useDict()
  const mark = useRef<LogoMarkHandle>(null)
  const year = new Date().getFullYear()
  return (
    <footer className="theme-dark relative overflow-clip border-t border-line pb-[calc(var(--dock-h)+40px)] lg:pb-10">
      <div className="wrap pt-[clamp(4rem,8vw,7rem)]">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <button
              type="button"
              aria-label={d.footer.back}
              onPointerEnter={() => mark.current?.play({ short: true })}
              onClick={() => {
                mark.current?.play({ short: true })
                scrollToId('top')
              }}
              className="w-fit text-bone"
            >
              <LogoMark ref={mark} className="w-[64px]" />
            </button>
            <p className="max-w-[44ch] text-[1rem] leading-relaxed text-muted">{d.footer.perimeter}</p>
          </div>
          <nav aria-label="Sections" className="lg:col-span-3 lg:col-start-7">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1 lg:grid-cols-1">
              {d.nav.items.map((i) => (
                <li key={i.id}>
                  <a
                    href={`#${i.id}`}
                    onClick={(e) => {
                      e.preventDefault()
                      scrollToId(i.id)
                    }}
                    className="inline-flex min-h-11 items-center"
                  >
                    <span className="link-draw">{i.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-col items-start gap-2 lg:col-span-3 lg:col-start-10">
            <p className="text-muted">{d.footer.rights}</p>
            <LangSwitch onSwitch={onSwitchLang} className="-ml-3" />
            <button type="button" onClick={() => scrollToId('top')} className="group inline-flex min-h-11 items-center gap-2.5 font-medium">
              <span className="link-draw">{d.footer.back}</span>
              <ArrowIcon dir="up" className="size-4 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        <div className="mt-[clamp(3.5rem,8vw,6rem)] select-none" aria-hidden>
          <p className="whitespace-nowrap text-center font-serif text-[clamp(2.6rem,11.6vw,11.5rem)] font-medium uppercase leading-[0.9] tracking-[0.06em] text-bone [font-variation-settings:'opsz'_60]">
            Secure Perf
          </p>
          <p className="label mt-5 text-center text-[clamp(0.62rem,0.5rem+0.5vw,0.9rem)] tracking-[0.42em] text-muted">
            {d.hero.tagline}
          </p>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-[0.85rem] text-muted sm:flex-row sm:justify-between">
          <span>© {year} SECURE PERF</span>
          <span>{d.contact.details.placeValue}</span>
        </div>
      </div>
    </footer>
  )
}
