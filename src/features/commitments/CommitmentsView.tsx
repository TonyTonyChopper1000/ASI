import { useState, type CSSProperties } from 'react'
import { usePublicFigures } from '@/data'
import { groundedValueAt } from '@/domain/outcome'
import { Panel } from '@/shared/Panel'
import { Pipeline } from './Pipeline'
import { Stalled } from './Stalled'

export default function CommitmentsView() {
  return (
    <>
      <div className="page-head"><h1>Commitments</h1></div>
      <Panel title="From promise to construction" origin="State figures, November 2026"><Pipeline /></Panel>
      <div className="halves">
        <Panel title="If more projects are grounded" origin="Projection"><Projection /></Panel>
        <Panel title="Stalled projects" origin="Sample data"><Stalled sectorId={null} /></Panel>
      </div>
    </>
  )
}

function Projection() {
  const f = usePublicFigures()
  const [count, setCount] = useState(() => Math.round((f.grounded + f.converted) / 2))
  const value = groundedValueAt(count, f)
  const filled = { '--filled': `${((count - f.grounded) / (f.proposals - f.grounded)) * 100}%` } as CSSProperties
  return (
    <>
      <p className="projection"><b>₹{value.toFixed(1)}</b> lakh crore being built</p>
      <label htmlFor="grounded">{count} of {f.proposals} projects grounded, {count - f.grounded} more than today</label>
      <input id="grounded" type="range" min={f.grounded} max={f.proposals} value={count} style={filled} onChange={(e) => setCount(Number(e.target.value))} />
      <p className="note">Uses the average value of a project still waiting. Real projects vary widely.</p>
    </>
  )
}
