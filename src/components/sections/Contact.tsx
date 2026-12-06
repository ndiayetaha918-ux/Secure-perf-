import { useId, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useDict } from '../../lib/i18n'
import { site } from '../../config'
import { cn } from '../../lib/cn'
import { BeamButton } from '../ui/BeamButton'

type Values = { name: string; organisation: string; role: string; email: string; need: string; message: string }
type Errors = Partial<Record<keyof Values, string>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function Contact() {
  const d = useDict()
  const c = d.contact
  const uid = useId()
  const [v, setV] = useState<Values>({ name: '', organisation: '', role: '', email: '', need: '', message: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [sent, setSent] = useState(false)

  const set = (k: keyof Values) => (e: { target: { value: string } }) => {
    setV((s) => ({ ...s, [k]: e.target.value }))
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }))
  }

  const validate = (): Errors => {
    const e: Errors = {}
    if (!v.name.trim()) e.name = c.errors.required
    if (!v.organisation.trim()) e.organisation = c.errors.required
    if (!v.email.trim()) e.email = c.errors.required
    else if (!EMAIL.test(v.email.trim())) e.email = c.errors.email
    if (!v.message.trim()) e.message = c.errors.required
    return e
  }

  const submit = (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus()
      return
    }
    // No server yet: the request opens in the visitor's mail app, already written.
    const need = v.need || c.fields.needs[c.fields.needs.length - 1]
    const subject = `${c.mailSubject} · ${need} · ${v.organisation}`
    const lines = [`${c.fields.name}: ${v.name}`, `${c.fields.organisation}: ${v.organisation}`]
    if (v.role.trim()) lines.push(`${c.fields.role}: ${v.role}`)
    lines.push(`${c.fields.email}: ${v.email}`, `${c.fields.need}: ${need}`, '', v.message)
    const body = lines.join('\n')
    window.location.href = `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  const field = (k: keyof Values, label: string, opts: { type?: string; optional?: boolean; autoComplete?: string } = {}) => (
    <div className="flex flex-col">
      <label htmlFor={`${uid}-${k}`} className="label text-muted">
        {label}
        {opts.optional && <span className="ml-2 normal-case tracking-normal">({c.fields.optional})</span>}
      </label>
      <input
        id={`${uid}-${k}`}
        name={k}
        type={opts.type ?? 'text'}
        autoComplete={opts.autoComplete}
        value={v[k]}
        onChange={set(k)}
        aria-invalid={errors[k] ? 'true' : undefined}
        aria-describedby={errors[k] ? `${uid}-${k}-err` : undefined}
        className="field"
      />
      <FieldError id={`${uid}-${k}-err`} msg={errors[k]} />
    </div>
  )

  return (
    <section id="contact" aria-labelledby="contact-title" className="theme-dark relative overflow-clip">
      {/* Ways of working */}
      <div id="collaboration" className="wrap pt-[clamp(5.5rem,10vw,9rem)]">
        <div className="grid gap-8 lg:grid-cols-12">
          <h2 className="text-h2 tracking-[-0.02em] lg:col-span-5">{d.engage.title}</h2>
          <ul className="grid border-t border-line sm:grid-cols-2 lg:col-span-7">
            {d.engage.items.map((it, i) => (
              <li
                key={it.name}
                className={cn('flex flex-col gap-2 border-b border-line py-6 sm:pr-6', i % 2 === 1 && 'sm:border-l sm:pl-6 sm:pr-0')}
              >
                <h3 className="font-serif text-[1.35rem] leading-tight">{it.name}</h3>
                <p className="text-[0.97rem] leading-relaxed text-muted">{it.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Contact */}
      <div className="wrap pb-[clamp(5rem,9vw,8rem)] pt-[clamp(5rem,9vw,8rem)]">
        <div
          className="relative grid gap-12 overflow-hidden border border-line px-5 py-10 sm:px-10 lg:grid-cols-12 lg:gap-10 lg:px-14 lg:py-16"
          style={{ background: 'radial-gradient(70% 90% at 0% 0%, rgb(224 69 43 / 0.09), transparent 60%), var(--color-ink-2)' }}
        >
          <div className="flex flex-col gap-8 lg:col-span-5">
            <h2 id="contact-title" className="text-h2 tracking-[-0.02em]">
              {c.title}
            </h2>
            <p className="max-w-[44ch] text-[1.05rem] leading-relaxed text-muted">{c.lead}</p>
            <dl className="mt-auto grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6">
              <div>
                <dt className="label text-muted">{c.details.place}</dt>
                <dd className="mt-1.5">{c.details.placeValue}</dd>
              </div>
              <div>
                <dt className="label text-muted">{c.details.delay}</dt>
                <dd className="mt-1.5">{c.details.delayValue}</dd>
              </div>
              <div className="col-span-2">
                <dt className="label text-muted">{c.details.languages}</dt>
                <dd className="mt-1.5">{c.details.languagesValue}</dd>
              </div>
            </dl>
          </div>

          <form noValidate onSubmit={submit} className="flex flex-col gap-7 lg:col-span-6 lg:col-start-7">
            <div className="grid gap-7 sm:grid-cols-2">
              {field('name', c.fields.name, { autoComplete: 'name' })}
              {field('organisation', c.fields.organisation, { autoComplete: 'organization' })}
              {field('role', c.fields.role, { optional: true, autoComplete: 'organization-title' })}
              {field('email', c.fields.email, { type: 'email', autoComplete: 'email' })}
            </div>
            <fieldset>
              <legend className="label text-muted">{c.fields.need}</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {c.fields.needs.map((n) => {
                  const on = v.need === n
                  return (
                    <label
                      key={n}
                      className={cn(
                        'relative inline-flex min-h-11 items-center rounded-full border px-4 text-[0.9rem] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cachet',
                        on ? 'border-bone bg-bone text-ink' : 'border-line text-fg hover:border-bone/50',
                      )}
                    >
                      <input type="radio" name="need" value={n} checked={on} onChange={set('need')} className="sr-only" />
                      {n}
                    </label>
                  )
                })}
              </div>
            </fieldset>
            <div className="flex flex-col">
              <label htmlFor={`${uid}-message`} className="label text-muted">
                {c.fields.message}
              </label>
              <textarea
                id={`${uid}-message`}
                name="message"
                rows={4}
                value={v.message}
                onChange={set('message')}
                aria-invalid={errors.message ? 'true' : undefined}
                aria-describedby={errors.message ? `${uid}-message-err` : undefined}
                className="field resize-y"
              />
              <FieldError id={`${uid}-message-err`} msg={errors.message} />
            </div>
            <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <BeamButton type="submit" className="w-full sm:w-auto">
                {c.submit}
              </BeamButton>
            </div>
            <AnimatePresence>
              {sent && (
                <motion.p
                  role="status"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[0.95rem] leading-relaxed text-muted"
                >
                  {c.sent} {c.sentFallback}{' '}
                  <a href={`mailto:${site.contactEmail}`} className="text-fg underline">
                    {site.contactEmail}
                  </a>
                  .
                </motion.p>
              )}
            </AnimatePresence>
          </form>
        </div>
      </div>
    </section>
  )
}

function FieldError({ id, msg }: { id: string; msg?: string }) {
  return (
    <AnimatePresence initial={false}>
      {msg && (
        <motion.p
          id={id}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden pt-2 text-[0.85rem] text-[#ff8a72]"
        >
          {msg}
        </motion.p>
      )}
    </AnimatePresence>
  )
}
