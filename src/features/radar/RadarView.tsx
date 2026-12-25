import { useState } from 'react'
import { useSectors, useSignalFeed } from '@/data'
import { feedLabel, seenLabel, signalName } from '@/domain/signal'
import type { Urgency as Level } from '@/domain/types'
import { SectorPicker } from '@/shared/SectorPicker'
import { useWorkspace } from '@/shared/store'
import { RINGS } from './layout'
import { RadarChart } from './RadarChart'
import { SignalCard, Urgency } from './SignalCard'

export default function RadarView() {
  const feed = useSignalFeed()
  const { signals } = feed
  const sectors = useSectors()
  const { focus, setFocus, signalId, openSignal } = useWorkspace()
  const [level, setLevel] = useState<Level | null>(null)
  const listed = signals.filter((s) => (!focus || s.sectorId === focus) && (!level || s.urgency === level))
  const selected = signals.find((s) => s.id === signalId) ?? listed.at(0)
  return (
    <>
      <div className="page-head">
        <h1>Opportunity radar</h1>
        <div className="controls">
          <SectorPicker id="radar-sector" label="Sector" value={focus} onChange={setFocus} allowAll />
          <div className="segments" role="group" aria-label="Urgency">
            <button type="button" aria-pressed={!level} onClick={() => setLevel(null)}>All</button>
            {RINGS.map((r) => <button key={r.urgency} type="button" aria-pressed={level === r.urgency} onClick={() => setLevel(r.urgency)}>{r.name}</button>)}
          </div>
        </div>
      </div>
      <div className="split">
        <RadarChart signals={signals} sectors={sectors} focus={focus} selectedId={selected?.id} onSelect={openSignal} />
        <section className="panel">{selected ? <SignalCard signal={selected} /> : <p>No signals here yet. Choose another sector or urgency.</p>}</section>
      </div>
      <section className="panel">
        <div className="panel-head"><h2>{listed.length} signals</h2><span>{feedLabel(feed)}</span></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>No.</th><th>Urgency</th><th>Company</th><th>What changed</th><th>Next move</th><th>Seen</th></tr></thead>
            <tbody>
              {listed.map((s) => (
                  <tr key={s.id} aria-selected={s === selected}>
                    <td>{signals.indexOf(s) + 1}</td>
                    <td><Urgency of={s} /></td>
                    <td><button type="button" className="link" onClick={() => openSignal(s.id)}>{signalName(s, sectors)}</button></td>
                    <td>{s.what}</td>
                    <td>{s.move}</td>
                    <td>{seenLabel(s, new Date())}</td>
                  </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
