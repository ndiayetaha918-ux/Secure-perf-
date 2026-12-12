import { useCallback, useEffect, useMemo, useState } from 'react'
import { flushSync } from 'react-dom'
import { fr } from './content/fr'
import { en } from './content/en'
import type { Lang } from './content/types'
import { DictContext } from './lib/i18n'
import { startSmoothScroll } from './lib/scroll'
import { Nav } from './components/Nav'
import { MobileDock } from './components/MobileDock'
import { Hero } from './components/sections/Hero'
import { Cabinet } from './components/sections/Cabinet'
import { Metiers } from './components/sections/Metiers'
import { Catalogue } from './components/sections/Catalogue'
import { Offers } from './components/sections/Offers'
import { Clients } from './components/sections/Clients'
import { Method } from './components/sections/Method'
import { Founders } from './components/sections/Founders'
import { Commitments } from './components/sections/Commitments'
import { Contact } from './components/sections/Contact'
import { Footer } from './components/sections/Footer'

// Kept in step with the <head> of index.html and en/index.html, for the in-page language switch.
const META = {
  fr: {
    title: 'SECURE PERF · Conseil, formation et recherche en sécurité',
    description:
      'Cabinet indépendant fondé à Dakar : conseil, formation et recherche en sécurité pour les autorités, les organisations internationales et les entreprises.',
    path: '/',
  },
  en: {
    title: 'SECURE PERF · Advisory, training and research in security',
    description:
      'Independent firm founded in Dakar: advisory, training and research in security for public authorities, international organisations and companies.',
    path: '/en/',
  },
}

/** The other language's URL, kept relative to wherever the site is served from. */
function urlFor(lang: Lang) {
  const { pathname, search, hash } = window.location
  const isEn = /\/en(\/(index\.html)?)?$/.test(pathname)
  if (lang === 'en' && !isEn) {
    const base = pathname.replace(/index\.html$/, '').replace(/\/?$/, '/')
    return `${base}en/${search}${hash}`
  }
  if (lang === 'fr' && isEn) {
    return `${pathname.replace(/en(\/(index\.html)?)?$/, '')}${search}${hash}`
  }
  return null
}

export function App({ initialLang }: { initialLang: Lang }) {
  const [lang, setLang] = useState<Lang>(initialLang)
  const dict = lang === 'fr' ? fr : en

  useEffect(() => startSmoothScroll(), [])

  useEffect(() => {
    const html = document.documentElement
    html.lang = lang
    html.dataset.lang = lang
    document.title = META[lang].title
    document.querySelector('meta[name="description"]')?.setAttribute('content', META[lang].description)
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (canonical) canonical.href = new URL(META[lang].path, canonical.href).href
  }, [lang])

  useEffect(() => {
    const onPop = () => setLang(/\/en(\/(index\.html)?)?$/.test(window.location.pathname) ? 'en' : 'fr')
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const switchLang = useCallback(() => {
    const next: Lang = lang === 'fr' ? 'en' : 'fr'
    const apply = () => flushSync(() => setLang(next))
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (doc.startViewTransition && !reduced) doc.startViewTransition(apply)
    else apply()
    if (/^https?:$/.test(window.location.protocol)) {
      const url = urlFor(next)
      if (url) window.history.pushState({ lang: next }, '', url)
    }
  }, [lang])

  const ctx = useMemo(() => dict, [dict])

  return (
    <DictContext.Provider value={ctx}>
      <a
        href="#main"
        className="fixed left-3 top-3 z-[60] -translate-y-24 rounded-full bg-bone px-4 py-2 text-sm font-semibold text-ink opacity-0 transition-[transform,opacity] focus:translate-y-0 focus:opacity-100"
      >
        {dict.meta.skip}
      </a>
      <Nav onSwitchLang={switchLang} />
      <main id="main">
        {/* Pathos: the promise, then "this is for you" */}
        <Hero />
        <Clients />
        {/* Logos, in brief: what the firm does */}
        <Metiers />
        {/* Ethos: why it can be trusted (purpose, conduct, people) */}
        <Cabinet />
        <Commitments />
        <Founders />
        {/* Logos, in detail: how it works, what it offers, how to engage */}
        <Method />
        <Catalogue />
        <Offers />
        {/* Action */}
        <Contact />
      </main>
      <Footer onSwitchLang={switchLang} />
      <MobileDock onSwitchLang={switchLang} />
    </DictContext.Provider>
  )
}
