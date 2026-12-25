import { useState, type CSSProperties } from 'react'
import { usePublicFigures } from '@/data'
import { groundedValueAt } from '@/domain/outcome'
import { useFriday } from '@/friday/store'
import { Block } from './Block'
import { Pipeline } from './Pipeline'
import { Stalled } from './Stalled'

export default function MouReport() {
  const sectorId = useFriday((s) => s.sectorId)
  return (
    <div className="mou-report">
      <Block title="Stuck projects" origin="Sample data"><Stalled sectorId={sectorId} /></Block>
      <Block title="If more projects are grounded" origin="Projection, all sectors"><Projection /></Block>
      <Block title="From promise to construction" origin="State figures, all sectors, November 2026" className="wide"><Pipeline /></Block>
    </div>
  )
}

function Projection() {
  const f = usePublicFigures()
  const [count, setCount] = useState(() => Math.round((f.grounded + f.converted) / 2))
  const filled = { '--filled': `${((count - f.grounded) / (f.proposals - f.grounded)) * 100}%` } as CSSProperties
  return (
    <>
      <p className="projection"><b>₹{groundedValueAt(count, f).toFixed(1)}</b> lakh crore being built</p>
      <label htmlFor="grounded">{count} of {f.proposals} projects grounded, {count - f.grounded} more than today</label>
      <input id="grounded" type="range" min={f.grounded} max={f.proposals} value={count} style={filled} onChange={(e) => setCount(Number(e.target.value))} />
      <p className="note">Uses the average value of a project still waiting. Real projects vary widely.</p>
    </>
  )
}
