import { Fragment, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useDict } from '../../lib/i18n'
import { scrollToId, ScrollTrigger } from '../../lib/scroll'
import { prefersReducedMotion } from '../../lib/media'
import { LogoMark, type LogoMarkHandle } from '../logo/LogoMark'
import { ArrowIcon, BeamButton } from '../ui/BeamButton'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export function Hero() {
  const d = useDict()
  const root = useRef<HTMLElement>(null)
  const mark = useRef<LogoMarkHandle>(null)
  const axis = useRef<HTMLDivElement>(null)
  const spot = useRef<HTMLDivElement>(null)
  const locked = useRef(false)

  const lightAxis = () => {
    const el = axis.current
    if (!el) return
    el.classList.remove('is-lit')
    void el.offsetWidth
    el.classList.add('is-lit')
  }

  useGSAP(
    () => {
      const reduced = prefersReducedMotion()
      const words = gsap.utils.toArray<HTMLElement>('[data-word]')
      const rise = gsap.utils.toArray<HTMLElement>('[data-rise]')
      const rules = gsap.utils.toArray<HTMLElement>('[data-rule]')

      mark.current?.play({
        delay: 0.15,
        onLock: () => {
          locked.current = true
          lightAxis()
        },
      })
      if (!reduced) {
        gsap.set(words, { yPercent: 108 })
        gsap.set(rise, { autoAlpha: 0, y: 18 })
        gsap.set(rules, { scaleX: 0, transformOrigin: '0% 50%' })
        const tl = gsap.timeline({ delay: 1.05 })
        tl.to(words, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.035 })
          .to(rise, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06 }, 0.25)
          .to(rules, { scaleX: 1, duration: 1.2, ease: 'expo.inOut' }, 0.2)
      }

      // The two branches part a little as the hero leaves the screen.
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          if (locked.current && !reduced) mark.current?.setSpread(self.progress)
        },
      })

      // Desktop: the mark leans toward the pointer; a soft light follows it.
      const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
      if (fine && !reduced && root.current) {
        const p = { x: 0, y: 0 }
        const qx = gsap.quickTo(p, 'x', { duration: 0.9, ease: 'power3', onUpdate: () => locked.current && mark.current?.setPointer(p.x, p.y) })
        const qy = gsap.quickTo(p, 'y', { duration: 0.9, ease: 'power3' })
        const sx = gsap.quickTo(spot.current, 'x', { duration: 1.2, ease: 'power3' })
        const sy = gsap.quickTo(spot.current, 'y', { duration: 1.2, ease: 'power3' })
        const onMove = (e: PointerEvent) => {
          const r = root.current!.getBoundingClientRect()
          qx((e.clientX / r.width - 0.5) * 2)
          qy((e.clientY / r.height - 0.5) * 2)
          sx(e.clientX - r.left)
          sy(e.clientY - r.top)
        }
        root.current.addEventListener('pointermove', onMove)
        return () => root.current?.removeEventListener('pointermove', onMove)
      }
    },
    { scope: root },
  )

  const replay = () => {
    locked.current = false
    mark.current?.setSpread(0)
    mark.current?.play({
      onLock: () => {
        locked.current = true
        lightAxis()
      },
    })
  }

  return (
    <section
      id="top"
      ref={root}
      aria-labelledby="hero-title"
      className="theme-dark relative isolate flex min-h-dvh flex-col overflow-clip pt-[var(--nav-h)]"
    >
      {/* soft light that follows the pointer (transform only) */}
      <div
        ref={spot}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 -z-10 hidden size-[1100px] -translate-x-1/2 -translate-y-1/2 rounded-full [@media(hover:hover)]:block"
        style={{ background: 'radial-gradient(closest-side, rgb(236 235 230 / 0.055), transparent)' }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-2/3"
        style={{ background: 'radial-gradient(60% 70% at 50% 100%, rgb(224 69 43 / 0.07), transparent 70%)' }}
      />

      <div className="relative flex flex-1 items-center justify-center py-6 lg:py-4">
        <div ref={axis} aria-hidden className="light-line absolute inset-x-0 top-1/2 -z-10" />
        <button
          type="button"
          onClick={replay}
          aria-label={d.hero.replay}
          title={d.hero.replay}
          className="relative rounded-[40%] p-4 text-bone"
          data-cursor={d.hero.replayCursor}
        >
          <LogoMark ref={mark} metal trace waitForPlay className="w-[clamp(150px,19vw,290px)] [@media(max-height:760px)]:w-[clamp(130px,15vw,220px)]" />
        </button>
      </div>

      <div className="wrap grid gap-7 pb-8 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pb-12">
        <h1 id="hero-title" className="text-display tracking-[-0.025em] lg:col-span-7">
          {d.hero.h1.split(' ').map((w, i) => (
            <Fragment key={`${d.lang}-${i}`}>
              <span className="-mb-[0.08em] inline-block overflow-hidden pb-[0.08em] align-top">
                <span data-word className="inline-block">
                  {w}
                </span>
              </span>{' '}
            </Fragment>
          ))}
        </h1>
        <div className="flex flex-col gap-7 lg:col-span-5 lg:col-start-8 lg:pl-6">
          <p data-rise className="max-w-[46ch] text-[1.02rem] leading-relaxed text-muted lg:text-[1.05rem]">
            {d.hero.lead}
          </p>
          <div data-rise className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
            <BeamButton className="w-full sm:w-auto" onClick={() => scrollToId('contact')}>
              {d.nav.cta}
            </BeamButton>
            <a
              href="#metiers"
              onClick={(e) => {
                e.preventDefault()
                scrollToId('metiers')
              }}
              className="ghost-btn justify-center sm:justify-start"
            >
              <span className="link-draw">{d.hero.ctaSecondary}</span>
              <ArrowIcon dir="down" className="arrow size-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="wrap pb-[calc(var(--dock-h)+28px)] lg:pb-8">
        <div data-rule className="h-px bg-line" />
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 pt-5 lg:grid-cols-4">
          {d.hero.facts.map((f) => (
            <div key={f.label} data-rise className="flex flex-col gap-1.5">
              <dt className="label text-muted">{f.label}</dt>
              <dd className="text-[0.95rem] leading-snug">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
