import type { Signal, Urgency } from '../src/domain/types.ts'
import { plain } from '../src/domain/plain.ts'
import type { Finding } from './classify.ts'
import type { Article } from './gdelt.ts'

const ORDER: Urgency[] = ['now', 'prepare', 'watch']
/** Most signals the radar can show in one sector and ring without crowding. */
export const LIMIT: Record<Urgency, number> = { now: 2, prepare: 2, watch: 3 }

/** Turns findings into signals. Link, outlet and date come from the article, never from the model. */
export function toSignals(findings: Finding[], articles: Article[], sectorIds: string[]): Signal[] {
  return findings.flatMap((f) => {
    const article = articles[f.article - 1]
    if (!article || !sectorIds.includes(f.sectorId)) return []
    // A name that is not in the headline was made up or misread.
    if (!plain(f.company).trim() || !plain(article.title).includes(plain(f.company))) return []
    const links = f.links.filter((l) => plain(l.name).trim() && plain(article.title).includes(plain(l.name))).map(({ country, ...l }) => ({ ...l, ...(country && { country }) }))
    return [{ id: article.url, sectorId: f.sectorId, company: f.company, urgency: f.urgency, what: f.what, move: f.move, source: article.outlet, url: article.url, seenAt: article.seenAt, ...(links.length && { links }) }]
  })
}

/** Most urgent first, then newest. One signal per company and sector, and no crowded cells. */
export function select(signals: Signal[]): Signal[] {
  const taken = new Set<string>()
  const count: Record<string, number> = {}
  return [...signals]
    .sort((a, b) => ORDER.indexOf(a.urgency) - ORDER.indexOf(b.urgency) || (b.seenAt ?? '').localeCompare(a.seenAt ?? ''))
    .filter((s) => {
      const company = `${s.sectorId} ${plain(s.company ?? '')}`
      const cell = `${s.sectorId} ${s.urgency}`
      if (taken.has(company) || (count[cell] ?? 0) >= LIMIT[s.urgency]) return false
      taken.add(company)
      count[cell] = (count[cell] ?? 0) + 1
      return true
    })
}
