import { useDict } from '../../lib/i18n'
import { SectionHead } from '../ui/SectionHead'

/** Who the firm works with: four groups, the name first. */
export function Clients() {
  const d = useDict()
  return (
    <section id="interlocuteurs" aria-labelledby="clients-title" className="theme-light section-y relative">
      <div className="wrap">
        <SectionHead id="clients-title" title={d.clients.title} />
        <ul className="mt-[clamp(3rem,6vw,4.5rem)] grid gap-x-10 border-t border-line sm:grid-cols-2">
          {d.clients.groups.map((g) => (
            <li key={g.name} className="flex flex-col gap-3 border-b border-line py-8">
              <h3 className="max-w-[28ch] font-serif text-[clamp(1.5rem,1.25rem+0.75vw,1.95rem)] font-medium leading-tight">{g.name}</h3>
              <p className="max-w-[48ch] text-[1.02rem] leading-relaxed text-muted">{g.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
