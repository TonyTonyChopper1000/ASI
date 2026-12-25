import { useDecisions, usePublicFigures, useSectors, useSignals } from '@/data'
import { davosCountdown } from '@/domain/davos'
import { investorLabel } from '@/domain/investor'
import { Pipeline } from '@/features/commitments/Pipeline'
import { Stalled } from '@/features/commitments/Stalled'
import { RadarChart } from '@/features/radar/RadarChart'
import { SignalCard } from '@/features/radar/SignalCard'
import { Panel } from '@/shared/Panel'
import { SectorPicker } from '@/shared/SectorPicker'
import { PANELS, useWorkspace, type PanelId } from '@/shared/store'
import { StateMap } from './StateMap'
import './overview.css'

export default function OverviewView() {
  const { focus, setFocus, hidden, togglePanel } = useWorkspace()
  const { davosOpens } = usePublicFigures()
  const urgent = useSignals().filter((s) => s.urgency === 'now' && (!focus || s.sectorId === focus)).length
  const sector = useSectors().find((s) => s.id === focus)
  const shows = (id: PanelId) => !hidden.includes(id)
  return (
    <>
      <div className="page-head">
        <div>
          <h1>{urgent === 0 ? 'Nothing urgent' : urgent === 1 ? '1 investor needs you now' : `${urgent} investors need you now`}</h1>
          <p>{sector ? sector.name : 'All seven priority sectors'}. {davosCountdown(davosOpens, new Date())}.</p>
        </div>
        <div className="controls">
          <SectorPicker id="focus" label="Dashboard for" value={focus} onChange={setFocus} allowAll />
          <details className="menu">
            <summary>Choose panels</summary>
            <div>
              {(Object.keys(PANELS) as PanelId[]).map((id) => (
                <label key={id} htmlFor={`panel-${id}`}><input type="checkbox" id={`panel-${id}`} checked={shows(id)} onChange={() => togglePanel(id)} />{PANELS[id]}</label>
              ))}
            </div>
          </details>
        </div>
      </div>
      {hidden.length === Object.keys(PANELS).length && <section className="panel">Every panel is hidden. Use “Choose panels” to bring one back.</section>}
      {shows('radar') && <RadarSection />}
      {shows('pipeline') && <Panel title="From promise to construction" origin="State figures, November 2026"><Pipeline /></Panel>}
      <div className="tiles">
        {shows('decisions') && <Panel title="Waiting for your word" origin="Sample data"><Decisions /></Panel>}
        {shows('stalled') && <Panel title="Stalled projects" origin="Sample data"><Stalled sectorId={focus} /></Panel>}
        {shows('map') && <Panel title="Where they would land" origin="Sample signals"><StateMap focus={focus} /></Panel>}
      </div>
    </>
  )
}

function RadarSection() {
  const signals = useSignals()
  const sectors = useSectors()
  const { focus, signalId, openSignal } = useWorkspace()
  const inFocus = signals.filter((s) => !focus || s.sectorId === focus)
  const selected = signals.find((s) => s.id === signalId) ?? inFocus.at(0)
  const next = inFocus.filter((s) => s !== selected).slice(0, 3)
  const label = (sectorId: string, id: string) => {
    const investor = sectors.find((s) => s.id === sectorId)?.investors.find((i) => i.id === id)
    return investor && investorLabel(investor)
  }
  return (
    <div className="split">
      <RadarChart signals={signals} sectors={sectors} focus={focus} selectedId={selected?.id} onSelect={openSignal} />
      <section className="panel">
        {selected && <SignalCard signal={selected} />}
        <div className="next">
          {next.map((s) => (
            <button key={s.id} type="button" onClick={() => openSignal(s.id)}>
              <span className={`number ${s.urgency}`}>{signals.indexOf(s) + 1}</span>
              <span><b>{label(s.sectorId, s.investorId)}</b>{s.what}</span>
            </button>
          ))}
        </div>
        <p className="origin">Sample data</p>
      </section>
    </div>
  )
}

function Decisions() {
  const { focus, approved, toggleApproved } = useWorkspace()
  const decisions = useDecisions().filter((d) => !focus || d.sectorId === focus)
  if (!decisions.length) return <p>No decisions are waiting in this sector.</p>
  return (
    <ul className="list">
      {decisions.map((d) => {
        const done = approved.includes(d.id)
        return (
          <li key={d.id}>
            <span><b>{d.what}</b>{d.why}</span>
            <button type="button" className={done ? 'button quiet' : 'button'} aria-pressed={done} aria-label={done ? `${d.approvedLabel}. Undo: ${d.what}` : `Approve: ${d.what}`} onClick={() => toggleApproved(d.id)}>
              {done ? d.approvedLabel : 'Approve'}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
