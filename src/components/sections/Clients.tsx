import { useDict } from '../../lib/i18n'

export function Clients() {
  const d = useDict()
  return (
    <section id="interlocuteurs" aria-labelledby="clients-title" className="theme-light relative">
      <div className="wrap pb-[clamp(5rem,10vw,8.5rem)]">
        <div className="grid gap-10 border-t border-line pt-[clamp(3rem,6vw,5rem)] lg:grid-cols-12">
          <h2 id="clients-title" className="text-h2 tracking-[-0.02em] lg:col-span-4">
            {d.clients.title}
          </h2>
          <ul className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
            {d.clients.groups.map((g) => (
              <li key={g.name} className="flex flex-col gap-3 border-t border-line py-7 first:border-t-0 sm:[&:nth-child(2)]:border-t-0 sm:first:pt-0 sm:[&:nth-child(2)]:pt-0 max-sm:first:pt-0">
                <h3 className="font-serif text-[1.45rem] leading-tight">{g.name}</h3>
                <p className="leading-relaxed text-muted">{g.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
