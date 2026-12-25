import { useEffect, useMemo, useRef, useState } from 'react'
import { useGraph } from '@/data'
import { linksOf, otherEnd, sentence, trace } from '@/domain/knowledge'
import { seenLabel } from '@/domain/signal'
import type { GraphLink, KnowledgeGraph, NodeKind } from '@/domain/types'
import { useFriday } from '@/friday/store'
import { startGraph } from './engine'
import { FindNode } from './FindNode'
import { KIND_IDS, KINDS } from './kinds'

type View = 'all' | GraphLink['view']
const VIEWS: { id: View; name: string }[] = [
  { id: 'all', name: 'Everything' },
  { id: 'news', name: 'Live news' },
  { id: 'company', name: 'One company' },
  { id: 'deals', name: 'Deals' },
]
const ORIGIN: Record<GraphLink['view'], string> = { news: 'Live news', company: 'Sample data', deals: 'Sample data' }

function only({ nodes, links }: KnowledgeGraph, view: View): KnowledgeGraph {
  if (view === 'all') return { nodes, links }
  const kept = links.filter((l) => l.view === view)
  const used = new Set(kept.flatMap((l) => [l.from, l.to]))
  return { nodes: nodes.filter((n) => used.has(n.id)), links: kept }
}

/** Everything Friday knows, drawn as one thing. Pick a point to see why it matters, or two to see what joins them. */
export default function GraphReport() {
  const everything = useGraph()
  const { nodeIds, openNodes } = useFriday()
  const [wanted, setWanted] = useState<View>('all')
  const [hidden, setHidden] = useState<Set<NodeKind>>(new Set())
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const engine = useRef<ReturnType<typeof startGraph>>(null)

  const chosen = useMemo(() => nodeIds.filter((id) => everything.nodes.some((n) => n.id === id)), [nodeIds, everything])
  const path = useMemo(() => (chosen.length === 2 ? trace(everything, chosen[0], chosen[1]) : null), [chosen, everything])
  // Something picked by name or by voice may lie outside the chosen view.
  const view = useMemo(() => {
    const { nodes, links } = only(everything, wanted)
    return chosen.every((id) => nodes.some((n) => n.id === id)) && (path ?? []).every((l) => links.includes(l)) ? wanted : 'all'
  }, [everything, wanted, chosen, path])
  const graph = useMemo(() => only(everything, view), [everything, view])
  const shown = path ?? (chosen.length === 1 ? linksOf(graph, chosen[0]) : [])

  useEffect(() => {
    engine.current = startGraph(canvas.current!, (id) => useFriday.getState().openNodes(id ? [id] : []))
    return () => engine.current?.stop()
  }, [])
  useEffect(() => engine.current?.setGraph(graph), [graph])
  useEffect(() => {
    engine.current?.setLook({ chosen, hidden, lit: new Set(shown.map((l) => graph.links.indexOf(l))) })
    // `shown` follows from the others.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graph, chosen, hidden, path])

  const kinds = KIND_IDS.map((kind) => ({ kind, count: graph.nodes.filter((n) => n.kind === kind).length })).filter((k) => k.count)
  const toggle = (kind: NodeKind) => setHidden((was) => {
    const next = new Set(was)
    if (!next.delete(kind)) next.add(kind)
    return next
  })
  return (
    <div className="knowledge" ref={stage}>
      <canvas ref={canvas} tabIndex={0} role="img" aria-label={`${graph.nodes.length} things and ${graph.links.length} connections. Arrow keys turn the view, plus and minus zoom. The search box above and the list beside it hold the same connections as text.`} />
      <div className="views" role="group" aria-label="What to show">
        {VIEWS.filter((v) => v.id === 'all' || everything.links.some((l) => l.view === v.id)).map((v) => (
          <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => { openNodes([]); setWanted(v.id) }}>{v.name}</button>
        ))}
      </div>
      <ul className="kinds" aria-label="Kinds of things">
        {kinds.map(({ kind, count }) => (
          <li key={kind}>
            <button type="button" aria-pressed={!hidden.has(kind)} onClick={() => toggle(kind)}>
              <svg viewBox="0 0 24 24" aria-hidden="true" style={{ stroke: KINDS[kind].color }}><path d={KINDS[kind].icon} /></svg>
              {KINDS[kind].label} <span>{count}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="lens" role="group" aria-label="View">
        <button type="button" className="icon" aria-label="Zoom in" onClick={() => engine.current?.zoom(0.75)}><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg></button>
        <button type="button" className="icon" aria-label="Zoom out" onClick={() => engine.current?.zoom(1.33)}><svg viewBox="0 0 24 24"><path d="M5 12h14" /></svg></button>
        <button type="button" className="icon" aria-label="Centre the view" onClick={() => engine.current?.recentre()}><svg viewBox="0 0 24 24"><path d="M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10M12 2v5M12 17v5M2 12h5M17 12h5" /></svg></button>
        {document.fullscreenEnabled && (
          <button type="button" className="icon" aria-label="Fill the screen" onClick={() => void (document.fullscreenElement ? document.exitFullscreen() : stage.current?.requestFullscreen())}><svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" /></svg></button>
        )}
      </div>
      <section className="block about" aria-live="polite">
        {chosen.length === 2 ? <Way graph={everything} ids={chosen} path={path} /> : chosen.length ? <Around graph={graph} id={chosen[0]} links={shown} /> : <Busiest graph={graph} view={view} />}
      </section>
    </div>
  )
}

const Mark = ({ kind }: { kind: NodeKind }) => (
  <svg className="mark" viewBox="0 0 24 24" aria-hidden="true" style={{ stroke: KINDS[kind].color }}><path d={KINDS[kind].icon} /></svg>
)

const Origin = ({ link }: { link: GraphLink }) =>
  link.source?.url ? <a href={link.source.url} target="_blank" rel="noreferrer">{link.source.label}, {seenLabel({ seenAt: link.source.seenAt }, new Date()).toLowerCase()}</a> : <small>{link.view === 'news' ? 'General knowledge' : ORIGIN[link.view]}</small>

function Around({ graph, id, links }: { graph: KnowledgeGraph; id: string; links: GraphLink[] }) {
  const openNodes = useFriday((s) => s.openNodes)
  const node = graph.nodes.find((n) => n.id === id)!
  return (
    <>
      <p className="meta"><Mark kind={node.kind} />{KINDS[node.kind].one}<button type="button" className="clear" onClick={() => openNodes([])}>Show all</button></p>
      <h2>{node.name}</h2>
      <FindNode key={id} label="Connect it to…" from={id} />
      <ol>
        {links.map((l) => (
          <li key={`${l.from}${l.says}${l.to}`}>
            <button type="button" onClick={() => openNodes([otherEnd(l, id)])}>{sentence(graph, l)}</button>
            <Origin link={l} />
          </li>
        ))}
      </ol>
    </>
  )
}

function Way({ graph, ids, path }: { graph: KnowledgeGraph; ids: string[]; path: GraphLink[] | null }) {
  const openNodes = useFriday((s) => s.openNodes)
  const [from, to] = ids.map((id) => graph.nodes.find((n) => n.id === id)!)
  return (
    <>
      <p className="meta">{path ? `${path.length} step${path.length === 1 ? '' : 's'}` : 'No connection yet'}<button type="button" className="clear" onClick={() => openNodes([])}>Show all</button></p>
      <h2>{from.name} to {to.name}</h2>
      {path ? (
        <ol className="steps">
          {path.map((l) => <li key={`${l.from}${l.says}${l.to}`}><b>{sentence(graph, l)}</b><Origin link={l} /></li>)}
        </ol>
      ) : <p>Nothing Friday has read joins these two.</p>}
      <button type="button" className="button quiet" onClick={() => openNodes([ids[0]])}>Back to {from.name}</button>
    </>
  )
}

const HINT: Record<View, string> = {
  all: 'Real news and sample data together. Each connection says which it is.',
  news: 'Real companies, from this week’s headlines.',
  company: 'A made-up company, its suppliers, policies and risks.',
  deals: 'Made-up investors and what holds their deals up.',
}

function Busiest({ graph, view }: { graph: KnowledgeGraph; view: View }) {
  const openNodes = useFriday((s) => s.openNodes)
  const busiest = graph.nodes.map((n) => ({ n, count: linksOf(graph, n.id).length })).sort((a, b) => b.count - a.count).slice(0, 7)
  return (
    <>
      <h2>Most connected</h2>
      <p>{HINT[view]}</p>
      <ol>
        {busiest.map(({ n, count }) => (
          <li key={n.id}><button type="button" className="row" onClick={() => openNodes([n.id])}><Mark kind={n.kind} />{n.name}<span>{count}</span></button></li>
        ))}
      </ol>
    </>
  )
}
