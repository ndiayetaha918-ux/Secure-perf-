import { useRef, type HTMLAttributes, type ReactNode } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from '@/lib/scroll'
import { cn } from '@/lib/cn'

gsap.registerPlugin(useGSAP, ScrollTrigger)

/*
 * CardDeal, rebuilt light.
 *
 * The first version (a card cut into 24 hinged strips, each strip drawing the whole card twice,
 * a full-screen blurred light repainted on every pointer move, every card kept in 3D) put about
 * 2,000 elements on screen and blurred the text. This one keeps the idea and drops the cost:
 *  - the cards sit in a real CSS grid; only their transform moves (compositor work, no layout);
 *  - each card is drawn once; the aurora is a layer under the text whose opacity rises and falls;
 *  - once a card lands its transform is the identity again, so the text is rasterised sharp;
 *  - the light behind the grid is blurred once and only translated after that.
 * On tall desktop screens the section pins while the cards are dealt; elsewhere each card
 * comes in as it reaches the screen. Reduced motion: everything is simply in place.
 */

export type DealCard = {
  /** The card's face, laid out by you. The card has a background and the aurora wash underneath. */
  content: ReactNode
  /** Stable key. */
  id: string
}

type Props = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  cards: DealCard[]
  /** Shown above the grid (the section's heading). */
  header?: ReactNode
  /** Extra classes on each card surface. */
  cardClassName?: string
}

const PIN = '(min-width: 1024px) and (min-height: 820px) and (prefers-reduced-motion: no-preference)'
const FLOW = '(not ((min-width: 1024px) and (min-height: 820px))) and (prefers-reduced-motion: no-preference)'
const COLS_Q = '(min-width: 768px)'
/** How strongly the aurora shows: on a card in flight, and behind the grid. Kept low on purpose. */
const WASH = 0.42
const GLOW = 0.5

export function CardDeal({ cards, header, className, cardClassName, ...rest }: Props) {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const section = root.current!
      const items = gsap.utils.toArray<HTMLElement>('[data-deal-card]', section)
      const washes = gsap.utils.toArray<HTMLElement>('[data-deal-wash]', section)
      const glow = section.querySelector<HTMLElement>('[data-deal-glow]')!
      gsap.set(glow, { xPercent: -50, yPercent: -50 })

      /** Which lower corner a card comes from: left half of the grid from the left, the rest from the right. */
      const sideOf = (i: number) => {
        const cols = window.matchMedia(COLS_Q).matches ? 2 : 1
        return cols === 1 ? (i % 2 ? 1 : -1) : i % cols < cols / 2 ? -1 : 1
      }

      const mm = gsap.matchMedia()

      mm.add(PIN, () => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.round(window.innerHeight * 1.15)}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        })
        items.forEach((card, i) => {
          const s = sideOf(i)
          const at = i * 0.3
          tl.fromTo(
            card,
            {
              x: () => s * window.innerWidth * 0.18,
              y: () => window.innerHeight * 0.75,
              rotationX: 26,
              rotationY: -s * 46,
              rotationZ: -s * 14,
              transformOrigin: s < 0 ? '0% 100%' : '100% 100%',
            },
            { x: 0, y: 0, rotationX: 0, rotationY: 0, rotationZ: 0, duration: 1, ease: 'power3.out' },
            at,
          )
          tl.fromTo(washes[i], { opacity: 0 }, { opacity: WASH, duration: 0.35 }, at)
          tl.to(washes[i], { opacity: 0, duration: 0.6 }, at + 0.75)
        })
        tl.fromTo(glow, { opacity: 0 }, { opacity: GLOW, duration: 0.7 }, '>-0.8')
      })

      mm.add(FLOW, () => {
        items.forEach((card, i) => {
          const s = sideOf(i)
          gsap
            .timeline({
              defaults: { ease: 'none' },
              scrollTrigger: { trigger: card.parentElement, start: 'top 100%', end: 'top 58%', scrub: 0.5 },
            })
            .fromTo(
              card,
              { xPercent: s * 28, y: 110, rotationX: 18, rotationY: -s * 30, rotationZ: -s * 7, transformOrigin: s < 0 ? '0% 100%' : '100% 100%' },
              { xPercent: 0, y: 0, rotationX: 0, rotationY: 0, rotationZ: 0, duration: 1, ease: 'power2.out' },
              0,
            )
            .fromTo(washes[i], { opacity: 0 }, { opacity: WASH, duration: 0.35 }, 0)
            .to(washes[i], { opacity: 0, duration: 0.45 }, 0.55)
        })
        gsap.fromTo(
          glow,
          { opacity: 0 },
          { opacity: GLOW, ease: 'none', scrollTrigger: { trigger: glow.parentElement, start: 'top 70%', end: 'center 50%', scrub: true } },
        )
      })

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(glow, { opacity: GLOW })
      })

      // The light follows a mouse once it's over the section; transform only.
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const toX = gsap.quickTo(glow, 'x', { duration: 0.9, ease: 'power3.out' })
        const toY = gsap.quickTo(glow, 'y', { duration: 0.9, ease: 'power3.out' })
        const area = glow.parentElement!
        const move = (e: PointerEvent) => {
          const b = area.getBoundingClientRect()
          toX(e.clientX - b.left - b.width / 2)
          toY(e.clientY - b.top - b.height / 2)
        }
        const leave = () => {
          toX(0)
          toY(0)
        }
        section.addEventListener('pointermove', move)
        section.addEventListener('pointerleave', leave)
        return () => {
          section.removeEventListener('pointermove', move)
          section.removeEventListener('pointerleave', leave)
          mm.revert()
        }
      }
      return () => mm.revert()
    },
    { scope: root, dependencies: [cards.length] },
  )

  return (
    <section ref={root} {...rest} className={cn('relative overflow-clip', className)}>
      <div className="wrap flex min-h-svh flex-col justify-center py-[var(--section-y)] lg:py-[calc(var(--nav-h)+2rem)]">
        {header}
        <div className="relative mt-[clamp(2.5rem,5vw,3.5rem)]">
          {/* The light: blurred once, then only moved. */}
          <div
            data-deal-glow
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[min(62rem,120%)] opacity-0 will-change-transform"
            style={{
              background: 'var(--aurora-ring)',
              maskImage: 'radial-gradient(closest-side, #000 0%, rgb(0 0 0 / 0.5) 45%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(closest-side, #000 0%, rgb(0 0 0 / 0.5) 45%, transparent 100%)',
              filter: 'blur(60px)',
              mixBlendMode: 'multiply',
            }}
          />
          <ul className="relative grid gap-4 [perspective:1600px] md:grid-cols-2 lg:gap-5">
            {cards.map((c) => (
              <li key={c.id} className="flex">
                <div
                  data-deal-card
                  className={cn('relative isolate flex w-full overflow-hidden rounded-[26px]', cardClassName)}
                >
                  {/* the aurora the card carries in flight, under the text */}
                  <span data-deal-wash aria-hidden className="absolute inset-0 -z-10 opacity-0" style={{ background: 'var(--aurora)', filter: 'saturate(0.75)' }} />
                  {c.content}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export default CardDeal
