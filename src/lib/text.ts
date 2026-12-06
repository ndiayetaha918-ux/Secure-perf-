/** "A, b (c, d), e." → ["A", "B (c, d)", "E"]: commas inside brackets stay put. */
export function splitList(text: string) {
  const out: string[] = []
  let depth = 0
  let cur = ''
  for (const ch of text.replace(/\.\s*$/, '')) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      out.push(cur)
      cur = ''
    } else cur += ch
  }
  out.push(cur)
  return out
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => x[0].toUpperCase() + x.slice(1))
}

/** Fills "{n}"-style placeholders. */
export const fill = (tpl: string, values: Record<string, string | number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''))
