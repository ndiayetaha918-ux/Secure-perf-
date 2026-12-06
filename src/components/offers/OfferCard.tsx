import { forwardRef } from 'react'
import { Layers, Handshake } from 'lucide-react'
import { useDict } from '../../lib/i18n'
import { cn } from '../../lib/cn'
import type { Glyph, Offer } from './data'

/**
 * A card of the ring. Packs show how they are assembled (a rail through
 * their parts, each with its catalogue reference); engagement models carry
 * a small drawing of how the work is framed.
 */
export const OfferCard = forwardRef<HTMLDivElement, { offer: Offer; className?: string; inert?: boolean }>(function OfferCard(
  { offer, className, inert },
  ref,
) {
  const d = useDict()
  const o = d.offers
  return (
    <div
      ref={ref}
      inert={inert}
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-[28px] border border-white/[0.09] p-6 sm:p-7',
        className,
      )}
      style={{ background: 'linear-gradient(180deg, #19191c 0%, #111113 100%)' }}
    >
      <p className="flex items-center gap-2 text-[0.8rem] font-semibold tracking-[0.04em] text-muted">
        {offer.kind === 'pack' ? (
          <Layers aria-hidden className="size-4" strokeWidth={1.6} />
        ) : (
          <Handshake aria-hidden className="size-4" strokeWidth={1.6} />
        )}
        {offer.kind === 'pack' ? o.kinds.pack : o.kinds.formule}
      </p>

      {offer.kind === 'pack' ? (
        <>
          <h3 className="mt-4 font-serif text-[clamp(1.4rem,1.2rem+0.6vw,1.75rem)] font-medium leading-[1.12] tracking-[-0.01em]">{offer.title}</h3>
          <ol className="relative mt-6 flex flex-col gap-3.5">
            <span aria-hidden className="absolute bottom-2 left-[4.5px] top-2 w-px bg-white/15" />
            {offer.parts.map((p) => (
              <li key={p.label} className="relative flex items-start gap-3.5">
                <span aria-hidden className="relative z-[1] mt-[0.42em] size-[10px] shrink-0 rounded-full border border-white/40 bg-ink-3" />
                <span className="min-w-0 flex-1 text-[0.95rem] leading-snug text-fg/90">{p.label}</span>
                {p.ref && (
                  <span className="shrink-0 rounded-full border border-white/15 px-2 py-0.5 text-[0.72rem] font-semibold uppercase tabular tracking-[0.05em] text-muted">
                    {p.ref}
                  </span>
                )}
              </li>
            ))}
          </ol>
          <div className="mt-auto flex items-baseline justify-between gap-4 border-t border-white/10 pt-4">
            <span className="label text-muted">{o.duration}</span>
            <span className="text-right font-serif text-[1.3rem] font-medium leading-tight">{offer.duration}</span>
          </div>
        </>
      ) : (
        <>
          <GlyphArt glyph={offer.glyph} className="mt-6 h-[7.5rem] w-full text-fg" />
          <h3 className="mt-auto font-serif text-[clamp(1.6rem,1.35rem+0.7vw,2rem)] font-medium leading-[1.08] tracking-[-0.01em]">{offer.title}</h3>
          <p className="mt-3 text-[1rem] leading-relaxed text-muted">{offer.text}</p>
        </>
      )}
    </div>
  )
})

/** Four drawings, one stroke weight, no ornament. */
function GlyphArt({ glyph, className }: { glyph: Glyph; className?: string }) {
  const stroke = { stroke: 'currentColor', strokeWidth: 1.4, fill: 'none', vectorEffect: 'non-scaling-stroke' as const }
  return (
    <svg viewBox="0 0 240 120" className={className} aria-hidden preserveAspectRatio="xMinYMid meet">
      {glyph === 'scope' && (
        // A bounded scope: a closed frame, the work inside it.
        <g>
          <rect x="2" y="12" width="150" height="96" rx="14" {...stroke} opacity="0.35" />
          <rect x="22" y="32" width="110" height="56" rx="8" fill="currentColor" opacity="0.9" />
          <path d="M170 60h60M218 48l12 12-12 12" {...stroke} opacity="0.55" />
        </g>
      )}
      {glyph === 'days' && (
        // A daily rate: days counted one by one.
        <g>
          {Array.from({ length: 14 }, (_, i) => (
            <rect key={i} x={2 + i * 16.5} y={i < 9 ? 30 : 46} width="8" height={i < 9 ? 60 : 28} rx="4" fill="currentColor" opacity={i < 9 ? 0.9 : 0.25} />
          ))}
        </g>
      )}
      {glyph === 'frame' && (
        // A framework agreement: the frame is set, expertise comes when called.
        <g>
          <path d="M2 34V14h20M130 14h20v20M150 86v20h-20M22 106H2V86" {...stroke} opacity="0.6" />
          <circle cx="76" cy="60" r="16" fill="currentColor" opacity="0.9" />
          <circle cx="196" cy="60" r="16" {...stroke} opacity="0.35" strokeDasharray="3 5" />
          <path d="M100 60h70" {...stroke} opacity="0.35" strokeDasharray="3 5" />
        </g>
      )}
      {glyph === 'consortium' && (
        // A tender, alone or with partners.
        <g>
          <circle cx="50" cy="60" r="40" fill="currentColor" opacity="0.9" />
          <circle cx="110" cy="60" r="40" {...stroke} opacity="0.55" />
          <circle cx="170" cy="60" r="40" {...stroke} opacity="0.3" />
        </g>
      )}
    </svg>
  )
}
