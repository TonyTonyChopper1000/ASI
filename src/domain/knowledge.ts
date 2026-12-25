import { plain } from './plain.ts'
import type { Decision, GraphLink, GraphNode, KnowledgeGraph, NodeKind, Sector, Signal, StalledCommitment } from './types'

/** Different words for one thing, so two reports about it meet in one place. */
const SAME: Record<string, string> = {
  us: 'United States', 'u s': 'United States', usa: 'United States', america: 'United States', uk: 'United Kingdom', britain: 'United Kingdom',
  'united arab emirates': 'UAE', korea: 'South Korea', lockheed: 'Lockheed Martin', 'us navy': 'U.S. Navy',
}
const proper = (name: string) => SAME[plain(name).trim()] ?? name
const idOf = (kind: NodeKind, name: string) => `${kind}:${plain(proper(name)).trim().replaceAll(' ', '-')}`

/** One made-up connection: who, does what, to whom. */
export type Fact = [fromKind: NodeKind, from: string, says: string, toKind: NodeKind, to: string]

interface Known {
  sectors: Sector[]
  signals: Signal[]
  stalled: StalledCommitment[]
  decisions: Decision[]
  company: Fact[]
}

/** Joins everything Friday knows into one graph. The same name is always the same point, whichever source it came from. */
export function buildGraph({ sectors, signals, stalled, decisions, company }: Known): KnowledgeGraph {
  const nodes = new Map<string, GraphNode>()
  const links = new Map<string, GraphLink>()
  const node = (kind: NodeKind, name: string, aka = name.includes(',') ? name.split(',')[0] : undefined) => {
    const id = idOf(kind, name)
    if (!nodes.has(id)) nodes.set(id, { id, kind, name: proper(name), ...(aka && { aka }) })
    return id
  }
  const link = (from: string, says: string, to: string, view: GraphLink['view'], source?: GraphLink['source']) => {
    if (from !== to) links.set(`${from} ${says} ${to}`, { from, to, says, view, ...(source && { source }) })
  }
  const sectorNode = (id: string) => {
    const s = sectors.find((x) => x.id === id)!
    return node('sector', s.name, s.shortName)
  }

  for (const s of signals) {
    if (!s.company) continue
    const source = { label: s.source, url: s.url, seenAt: s.seenAt }
    const from = node('organisation', s.company)
    link(from, 'is active in', sectorNode(s.sectorId), 'news', source)
    for (const l of s.links ?? []) {
      const to = node(l.kind, l.name)
      link(from, l.says, to, 'news', source)
      if (l.country) link(to, 'is in', node('place', l.country), 'news')
    }
  }

  for (const [fromKind, from, says, toKind, to] of company) link(node(fromKind, from), says, node(toKind, to), 'company')

  for (const s of sectors) {
    const sector = sectorNode(s.id)
    link(sector, 'would suit a site in', node('place', s.place), 'deals')
    for (const i of s.investors.slice(0, 3)) {
      const investor = node('organisation', `${i.kind}, ${i.country}`)
      link(investor, 'invests in', sector, 'deals')
      link(investor, 'is based in', node('place', i.country), 'deals')
    }
  }
  for (const c of stalled) {
    const blocker = node('risk', c.blocker)
    link(blocker, 'is holding up', node('organisation', c.investor), 'deals')
    link(node('organisation', c.owner[0].toUpperCase() + c.owner.slice(1)), 'can clear', blocker, 'deals')
  }
  for (const d of decisions) link(node('decision', d.what), 'would move', sectorNode(d.sectorId), 'deals')

  return { nodes: [...nodes.values()], links: [...links.values()] }
}

export const linksOf = (graph: KnowledgeGraph, id: string) => graph.links.filter((l) => l.from === id || l.to === id)
export const otherEnd = (link: GraphLink, id: string) => (link.from === id ? link.to : link.from)

/** Being in the same sector says little, so a way through anything more telling wins. */
const cost = (l: GraphLink) => (l.to.startsWith('sector:') || l.from.startsWith('sector:') ? 2.5 : 1)

/** The most telling way from one point to another. Real news is never joined through made-up samples. */
export function trace(graph: KnowledgeGraph, from: string, to: string): GraphLink[] | null {
  const inNews = (id: string) => linksOf(graph, id).some((l) => l.view === 'news')
  const usable = inNews(from) && inNews(to) ? graph.links.filter((l) => l.view === 'news') : graph.links
  const best = new Map<string, { total: number; by: GraphLink | null }>([[from, { total: 0, by: null }]])
  const open = new Set([from])
  while (open.size) {
    const at = [...open].reduce((a, b) => (best.get(b)!.total < best.get(a)!.total ? b : a))
    if (at === to) break
    open.delete(at)
    for (const l of usable) {
      if (l.from !== at && l.to !== at) continue
      const next = otherEnd(l, at)
      const total = best.get(at)!.total + cost(l)
      if (total < (best.get(next)?.total ?? Infinity)) {
        best.set(next, { total, by: l })
        open.add(next)
      }
    }
  }
  if (!best.has(to)) return null
  const path: GraphLink[] = []
  for (let at = to, l = best.get(at)!.by; l; l = best.get(at)!.by) {
    path.unshift(l)
    at = otherEnd(l, at)
  }
  return path
}

/** Things named in a question, in the order they were named. */
export function findNodes(question: string, { nodes }: KnowledgeGraph): string[] {
  let words = plain(question)
  const found: { id: string; at: number }[] = []
  const names = nodes.flatMap((n) => [n.name, n.aka].flatMap((name) => (name ? [{ id: n.id, name }] : [])))
  for (const { id, name } of names.sort((a, b) => b.name.length - a.name.length)) {
    // Short names such as AI or DHL count only when written in capitals.
    if (name.length < 4 && !new RegExp(`\\b${name}\\b`).test(question)) continue
    const at = words.indexOf(plain(name))
    if (at < 0) continue
    if (!found.some((f) => f.id === id)) found.push({ id, at })
    words = words.replace(plain(name), ` ${'#'.repeat(plain(name).length - 2)} `)
  }
  if (/\b(US|USA|America)\b/.test(question)) {
    const id = idOf('place', 'us')
    if (nodes.some((n) => n.id === id) && !found.some((f) => f.id === id)) found.push({ id, at: question.search(/\b(US|USA|America)\b/) })
  }
  return found.sort((a, b) => a.at - b.at).map((f) => f.id)
}

const nameOf = (graph: KnowledgeGraph, id: string) => {
  const n = graph.nodes.find((x) => x.id === id)!
  if (n.kind === 'sector') return /^[A-Z][A-Z]/.test(n.name) ? n.name : n.name[0].toLowerCase() + n.name.slice(1)
  return /^(United |UAE|Netherlands|U\.S\. )/.test(n.name) ? `the ${n.name}` : n.name
}
/** "TSMC plans a chip factory in Texas" */
export const sentence = (graph: KnowledgeGraph, l: GraphLink) => {
  const text = `${nameOf(graph, l.from)} ${l.says} ${nameOf(graph, l.to)}`
  return text[0].toUpperCase() + text.slice(1)
}

/** What Friday says about the whole graph, one point in it, or the way between two. */
export function describe(graph: KnowledgeGraph, ids: string[]): string {
  const say = (links: GraphLink[]) => links.map((l) => `${sentence(graph, l)}.`).join(' ')
  const [a, b] = ids
  if (a && b) {
    const path = trace(graph, a, b)
    if (!path) return `I see no connection between ${nameOf(graph, a)} and ${nameOf(graph, b)} yet.`
    return path.length === 1 ? say(path) : `${path.length} steps join them. ${say(path)}`
  }
  if (a) {
    const links = linksOf(graph, a)
    const total = `${links.length} connection${links.length === 1 ? '' : 's'}`
    return links.length > 3 ? `${total}. Among them: ${say(links.slice(0, 2))}` : `${total}. ${say(links)}`
  }
  return `I am following ${graph.nodes.length} things and ${graph.links.length} connections between them. Pick any point, or ask me how two are connected.`
}
