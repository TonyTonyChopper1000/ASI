import { investorLabel } from '@/domain/investor'
import type { Investor, Sector, Signal } from '@/domain/types'

export interface Node {
  id: string
  column: number
  /** Vertical centre, 0 to 1. */
  y: number
  text: string
}
export type Edge = [from: string, to: string]

export const COLUMNS = ['Signal', 'Investor', 'Needs', 'Andhra Pradesh has', 'So propose']

/** The chain of reasoning from a piece of news to a proposal, read left to right. */
export function buildGraph(sector: Sector, investor: Investor, signal?: Signal): { nodes: Node[]; edges: Edge[] } {
  const spread = (i: number, count: number) => (i + 0.5) / count
  const { matches } = sector
  const nodes: Node[] = [
    { id: 'signal', column: 0, y: 0.5, text: signal?.what ?? 'Nothing new this month' },
    { id: 'investor', column: 1, y: 0.5, text: investorLabel(investor) },
    ...matches.flatMap((m, i) => [
      { id: `need-${i}`, column: 2, y: spread(i, matches.length), text: m.need },
      { id: `answer-${i}`, column: 3, y: spread(i, matches.length), text: m.answer },
    ]),
    { id: 'place', column: 4, y: 0.3, text: sector.place },
    { id: 'policy', column: 4, y: 0.7, text: sector.policy },
  ]
  const edges: Edge[] = [
    ['signal', 'investor'],
    ...matches.flatMap((_, i): Edge[] => [['investor', `need-${i}`], [`need-${i}`, `answer-${i}`], [`answer-${i}`, 'place'], [`answer-${i}`, 'policy']]),
  ]
  return { nodes, edges }
}

/** Everything upstream and downstream of a node. */
export function connected(id: string, edges: Edge[]): Set<string> {
  const found = new Set([id])
  const walk = (from: 0 | 1) => {
    const queue = [id]
    for (const at of queue) for (const e of edges) if (e[from] === at && !queue.includes(e[1 - from])) queue.push(e[1 - from])
    queue.forEach((n) => found.add(n))
  }
  walk(0)
  walk(1)
  return found
}
