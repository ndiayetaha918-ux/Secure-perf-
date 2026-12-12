import { Fragment, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useDict } from '../../lib/i18n'
import { scrollToId, ScrollTrigger } from '../../lib/scroll'
import { prefersReducedMotion } from '../../lib/media'
import { LogoMark, type LogoMarkHandle } from '../logo/LogoMark'
import { Button } from '../ui/Button'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/** Marks the intro as finished: the navigation is allowed to appear. */
function introDone() {
  document.documentElement.dataset.intro = 'done'
}

/**
 * The opening, in one order: the mark assembles alone in the middle of the
 * screen, then settles above the title while the title rises, then the
 * sentence and the actions, then the navigation.
 */
export function Hero() {
  const d = useDict()
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const mark = useRef<LogoMarkHandle>(null)
  const locked = useRef(false)

  useGSAP(
    (_, contextSafe) => {
      const reduced = prefersReducedMotion()
      const cleanups: (() => void)[] = []
      const words = gsap.utils.toArray<HTMLElement>('[data-word]')
      const rise = gsap.utils.toArray<HTMLElement>('[data-rise]')

      // Arriving mid-page (reload, anchor): no ceremony.
      const skip = reduced || window.scrollY > window.innerHeight * 0.5
      if (skip) {
        mark.current?.play()
        locked.current = true
        introDone()
      } else {
        gsap.set(words, { yPercent: 110 })
        gsap.set(rise, { autoAlpha: 0, y: 16 })

        let started = false
        const start = contextSafe!(() => {
          if (started) return
          started = true
          // Centre the mark on the screen while it assembles. Measured once the
          // fonts are in, since the title's line breaks decide where the mark sits.
          const r = stage.current!.getBoundingClientRect()
          const offset = window.innerHeight / 2 - (r.top + r.height / 2)
          gsap.set(stage.current, { y: offset, scale: 1.18 })
          const reveal = () => {
            locked.current = true
            const tl = gsap.timeline()
            tl.to(stage.current, { y: 0, scale: 1, duration: 1.15, ease: 'expo.inOut' }, 0.15)
              .to(words, { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: 0.04 }, 0.85)
              .to(rise, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.09 }, 1.2)
              .call(introDone, [], 1.5)
          }
          mark.current?.play({ delay: 0.2, onLock: reveal })
        })
        // The mark is hidden until it plays, so waiting for the fonts shows nothing
        // moving; a slow font never holds the opening back by more than a moment.
        let gone = false
        const wait = window.setTimeout(() => !gone && start(), 900)
        document.fonts?.ready.then(() => !gone && start())
        cleanups.push(() => {
          gone = true
          window.clearTimeout(wait)
        })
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

      // Desktop: the mark leans slightly toward the pointer.
      const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
      if (fine && !reduced && root.current) {
        const p = { x: 0, y: 0 }
        const qx = gsap.quickTo(p, 'x', { duration: 1, ease: 'power3', onUpdate: () => locked.current && mark.current?.setPointer(p.x, p.y) })
        const qy = gsap.quickTo(p, 'y', { duration: 1, ease: 'power3' })
        const el = root.current
        // measured on entry, not on every move
        let r = el.getBoundingClientRect()
        const onEnter = () => (r = el.getBoundingClientRect())
        const onMove = (e: PointerEvent) => {
          qx(((e.clientX - r.left) / r.width - 0.5) * 2)
          qy(((e.clientY - r.top) / r.height - 0.5) * 2)
        }
        el.addEventListener('pointerenter', onEnter)
        el.addEventListener('pointermove', onMove)
        cleanups.push(() => {
          el.removeEventListener('pointerenter', onEnter)
          el.removeEventListener('pointermove', onMove)
        })
      }
      return () => cleanups.forEach((c) => c())
    },
    { scope: root },
  )

  return (
    <section
      id="top"
      ref={root}
      aria-labelledby="hero-title"
      className="theme-dark relative isolate flex min-h-dvh flex-col overflow-clip pt-[var(--nav-h)] pb-[calc(var(--dock-h)+24px)] lg:pb-[var(--nav-h)]"
    >
      {/* A soft white light from above, so the black is never flat; drawn once, never animated. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background: [
            'radial-gradient(70% 55% at 50% -8%, rgb(255 255 255 / 0.13), rgb(255 255 255 / 0.04) 45%, transparent 72%)',
            'radial-gradient(45% 35% at 50% 32%, rgb(255 255 255 / 0.05), transparent 70%)',
            'linear-gradient(180deg, #131315 0%, #0b0b0c 62%, #0a0a0b 100%)',
          ].join(', '),
        }}
      />
      <div className="wrap flex flex-1 flex-col items-center justify-center text-center">
        <div ref={stage} className="mb-[clamp(2rem,5vh,3.5rem)] will-change-transform">
          <LogoMark
            ref={mark}
            metal
            trace
            waitForPlay
            className="w-[clamp(104px,12vw,184px)] [@media(max-height:720px)]:w-[clamp(96px,10vw,140px)]"
          />
        </div>

        <h1 id="hero-title" className="text-display max-w-[17ch] tracking-[-0.03em]">
          {d.hero.h1.split(' ').map((w, i) => (
            <Fragment key={`${d.lang}-${i}`}>
              <span className="-mb-[0.1em] inline-block overflow-hidden pb-[0.1em] align-top">
                <span data-word className="inline-block">
                  {w}
                </span>
              </span>{' '}
            </Fragment>
          ))}
        </h1>

        <p data-rise className="mt-[clamp(1.25rem,3.2vh,2.25rem)] max-w-[60ch] text-lead text-muted max-sm:text-[1.03rem]">
          {d.hero.lead}
        </p>

        <div data-rise className="mt-[clamp(1.75rem,4vh,2.75rem)] flex w-full flex-col items-center gap-2 sm:w-auto sm:flex-row sm:gap-5">
          <Button className="w-full sm:w-auto" onClick={() => scrollToId('contact')}>
            {d.nav.cta}
          </Button>
          {/* on phones the dock already leads on; the second call would sit under it */}
          <Button
            as="a"
            className="max-sm:hidden"
            variant="text"
            arrow="down"
            href="#metiers"
            onClick={(e) => {
              e.preventDefault()
              scrollToId('metiers')
            }}
          >
            {d.hero.ctaSecondary}
          </Button>
        </div>
      </div>
    </section>
  )
}
