import { useMemo } from 'react'
import { useDict } from '@/lib/i18n'
import { useMedia } from '@/lib/media'
import { CardDeal, type DealCard } from '@/components/ui/card-deal'

/*
 * Who the firm works with: four cards dealt into a grid as the page scrolls.
 * The rainbow is the light the cards carry in flight; once down they drain back
 * to paper and ink, and the light only glows through the gaps, under the pointer.
 */
const HUES = '#ff9a9e, #fbc77c, #f3ec85, #8eebb6, #84cbfa, #a79cff, #f39bd6'
const RAINBOW = `linear-gradient(125deg, ${HUES})`
const RAINBOW_RING = `conic-gradient(from 200deg at var(--gx, 50%) var(--gy, 50%), ${HUES}, #ff9a9e)`

export function Clients() {
  const d = useDict()
  const c = d.clients
  // phones keep the bottom of the screen free for the navigation dock
  const phone = useMedia('(max-width: 639px)')

  const cards = useMemo<DealCard[]>(
    () =>
      c.groups.map((g, i) => ({
        label: `${g.name} : ${g.text}`,
        content: (
          // The card is the size container, so cqw measures the whole card.
          <div
            className="h-full w-full [container-type:size]"
            style={{
              background: 'var(--deal-bg, #fbfaf6)',
              color: 'var(--deal-ink, var(--color-ink))',
              boxShadow: 'inset 0 0 0 1px rgb(10 10 11 / 0.09)',
            }}
          >
            <div className="flex h-full flex-col justify-between p-[6cqw]">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="max-w-[80%] font-serif text-[6.2cqw] font-medium leading-[1.06] tracking-[-0.015em]">{g.name}</h3>
                <span className="tabular text-[max(12px,2.6cqw)] font-semibold" style={{ color: 'var(--deal-mute, var(--color-steel))' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <p
                className="max-w-[88%] text-[max(13px,3.05cqw)] leading-[1.45]"
                style={{ color: 'var(--deal-mute, #4d4c51)' }}
              >
                {g.text}
              </p>
            </div>
          </div>
        ),
      })),
    [c.groups],
  )

  return (
    <CardDeal
      id="interlocuteurs"
      aria-labelledby="clients-title"
      className="theme-light"
      cards={cards}
      columns={2}
      aspect={0.62}
      radius={22}
      length={2.8}
      curl={72}
      headroom={phone ? 0.14 : 0.2}
      footroom={phone ? 0.2 : 0.1}
      tint={RAINBOW}
      tintInk="#0a0a0b"
      shade="#0a0a0b"
      lightStyle={{
        opacity: 'calc(var(--form) * 0.95)',
        background: RAINBOW_RING,
        filter: 'blur(40px)',
        maskImage: 'radial-gradient(circle 34vmax at var(--gx, 50%) var(--gy, 50%), #000 0%, rgb(0 0 0 / 0.6) 42%, transparent 74%)',
        WebkitMaskImage:
          'radial-gradient(circle 34vmax at var(--gx, 50%) var(--gy, 50%), #000 0%, rgb(0 0 0 / 0.6) 42%, transparent 74%)',
      }}
    >
      {/* The title opens the section in the middle of the screen, then lifts and fades as the first card rises. */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-[var(--gutter)] text-center">
        <h2
          id="clients-title"
          className="text-display max-w-[14ch] tracking-[-0.03em]"
          style={{
            opacity: 'clamp(0, 1 - (var(--p) - 0.01) * 11, 1)',
            translate: '0 calc(clamp(0, var(--p) - 0.01, 0.1) * -60svh)',
            filter: 'blur(calc(clamp(0, var(--p) - 0.01, 0.1) * 40px))',
          }}
        >
          {c.title}
        </h2>
      </div>
      {/* …and stays above the grid, smaller, once the cards are down. */}
      <p
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[calc(var(--nav-h)+1rem)] text-center font-serif text-[clamp(1.6rem,1.2rem+1.4vw,2.6rem)] font-medium tracking-[-0.02em] max-sm:top-6"
        style={{ opacity: 'clamp(0, (var(--form) - 0.1) * 2.5, 1)', translate: '0 calc((1 - var(--form)) * 12px)' }}
      >
        {c.title}
      </p>
    </CardDeal>
  )
}
