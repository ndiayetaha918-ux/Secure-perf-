import { useMemo } from 'react'
import { Building2, Globe, Landmark, UsersRound, type LucideIcon } from 'lucide-react'
import { useDict } from '@/lib/i18n'
import { CardDeal, type DealCard } from '@/components/ui/card-deal'
import { SectionHead } from '@/components/ui/SectionHead'

/*
 * Who the firm works with: four cards dealt into a grid as the page scrolls.
 * The text stays plain: the aurora only rings each card, very faintly, once it
 * has landed, and lights the grid from behind.
 */
const ICONS: LucideIcon[] = [Landmark, Globe, Building2, UsersRound]

export function Clients() {
  const d = useDict()
  const c = d.clients

  const cards = useMemo<DealCard[]>(
    () =>
      c.groups.map((g, i) => {
        const Icon = ICONS[i] ?? Landmark
        return {
          id: g.name,
          content: (
            <article className="flex w-full flex-col p-7 sm:p-8 lg:min-h-[16.5rem] lg:p-9">
              <div className="flex items-start justify-between gap-4">
                {/* an aurora thread around the institution's mark */}
                <span className="rounded-[18px] bg-aurora p-px">
                  <span className="grid size-14 place-items-center rounded-[17px] bg-ink text-bone">
                    <Icon aria-hidden className="size-6" strokeWidth={1.5} />
                  </span>
                </span>
                <span aria-hidden className="tabular pt-1 text-[0.95rem] font-semibold text-steel">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <h3 className="mt-7 max-w-[22ch] font-serif text-[clamp(1.6rem,1.25rem+1vw,2.2rem)] font-medium leading-[1.08] tracking-[-0.015em]">
                {g.name}
              </h3>
              <p className="mt-3 max-w-[48ch] text-[1.06rem] leading-relaxed text-muted">{g.text}</p>
            </article>
          ),
        }
      }),
    [c.groups],
  )

  return (
    <CardDeal
      id="interlocuteurs"
      aria-labelledby="clients-title"
      className="theme-light"
      cards={cards}
      cardClassName="border border-line bg-[#fbfaf6]"
      header={<SectionHead id="clients-title" title={c.title} />}
    />
  )
}
