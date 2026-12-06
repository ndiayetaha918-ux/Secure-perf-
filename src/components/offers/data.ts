import type { Dict } from '../../content/types'
import { splitList } from '../../lib/text'

/**
 * The cards of the offers ring, built only from the catalogue's real content:
 * the four packaged offers and the four ways of working together.
 */
export type Part = { label: string; ref?: string }

export type Offer =
  | { id: string; kind: 'pack'; title: string; parts: Part[]; duration: string }
  | { id: string; kind: 'formule'; title: string; text: string; glyph: Glyph }

/** One drawing per engagement model: fixed scope, daily rate, framework, consortium. */
export type Glyph = 'scope' | 'days' | 'frame' | 'consortium'
const GLYPHS: Glyph[] = ['scope', 'days', 'frame', 'consortium']

/** "Plan de crise (SR1)" → { label: "Plan de crise", ref: "SR1" } */
function toPart(text: string): Part {
  const m = text.match(/^(.*?)\s*\(([^)]+)\)$/)
  return m ? { label: m[1], ref: m[2] } : { label: text }
}

export function buildOffers(d: Dict): Offer[] {
  const packs: Offer[] = d.offers.packs.map((p, i) => ({
    id: `pack-${i}`,
    kind: 'pack',
    title: p.name,
    parts: splitList(p.content).map(toPart),
    duration: p.duration,
  }))
  const formules: Offer[] = d.offers.formules.map((f, i) => ({
    id: `formule-${i}`,
    kind: 'formule',
    title: f.name,
    text: f.text,
    glyph: GLYPHS[i % GLYPHS.length],
  }))
  return [...packs, ...formules]
}
