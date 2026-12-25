import { useState } from 'react'
import type { Investor, Sector, Signal } from '@/domain/types'
import { buildGraph, COLUMNS, connected } from './graph'

/* Percent of the drawing's width. */
const NODE = 16.4
const STEP = (100 - NODE) / (COLUMNS.length - 1)

export function EvidenceGraph({ sector, investor, signal }: { sector: Sector; investor: Investor; signal?: Signal }) {
  const { nodes, edges } = buildGraph(sector, investor, signal)
  const [pointed, setPointed] = useState<string | null>(null)
  const lit = pointed ? connected(pointed, edges) : null
  const find = (id: string) => nodes.find((n) => n.id === id)!
  return (
    <div className="graph-wrap" tabIndex={0} role="group" aria-label="Reasoning from signal to proposal. Scrolls sideways on small screens.">
      <div className="graph-columns" aria-hidden="true">{COLUMNS.map((c, i) => <span key={c} style={{ left: `${i * STEP}%`, width: `${NODE}%` }}>{c}</span>)}</div>
      <div className="graph" onPointerLeave={() => setPointed(null)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {edges.map(([from, to]) => {
            const a = find(from)
            const b = find(to)
            const x0 = a.column * STEP + NODE
            const x1 = b.column * STEP
            const mid = (x0 + x1) / 2
            return <path key={from + to} className={lit?.has(from) && lit.has(to) ? 'lit' : ''} d={`M${x0} ${a.y * 100}C${mid} ${a.y * 100} ${mid} ${b.y * 100} ${x1} ${b.y * 100}`} />
          })}
        </svg>
        {nodes.map((n) => (
          <button
            key={n.id}
            type="button"
            className={`node column-${n.column}${lit && !lit.has(n.id) ? ' dim' : ''}`}
            style={{ left: `${n.column * STEP}%`, top: `${n.y * 100}%`, width: `${NODE}%` }}
            onPointerEnter={() => setPointed(n.id)}
            onFocus={() => setPointed(n.id)}
            onBlur={() => setPointed(null)}
          >
            {n.text}
          </button>
        ))}
      </div>
    </div>
  )
}
