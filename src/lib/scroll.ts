import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

/** Smooth wheel scrolling on mouse/trackpad devices only; touch keeps native scrolling. */
export function startSmoothScroll() {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!fine || reduced || lenis) return () => {}
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95, anchors: false })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

export function scrollToId(id: string) {
  const el = id === 'top' ? document.body : document.getElementById(id)
  if (!el) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 76
  if (lenis) {
    lenis.scrollTo(id === 'top' ? 0 : el, { offset: id === 'top' ? 0 : -navH + 1, duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) })
  } else {
    const y = id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - navH + 1
    window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' })
  }
  // Move focus for keyboard and screen-reader users without a second jump.
  if (id !== 'top') {
    const target = el.querySelector<HTMLElement>('h2, h1') ?? el
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }
}

export function lockScroll(locked: boolean) {
  if (lenis) (locked ? lenis.stop() : lenis.start())
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

export { ScrollTrigger }
