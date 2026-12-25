import { useState, type CSSProperties } from 'react'
import { usePortfolio } from '@/data'
import { groundedValueAt } from '@/domain/outcome'
import { useFriday } from '@/friday/store'
import { Block } from './Block'
import { Pipeline } from './Pipeline'
import { Stalled } from './Stalled'

export default function MouReport() {
  const sectorId = useFriday((s) => s.sectorId)
  return (
    <div className="mou-report">
      <Block title="Stuck deals" origin="Sample data"><Stalled sectorId={sectorId} /></Block>
      <Block title="If more deals reach construction" origin="Projection, sample data"><Projection /></Block>
      <Block title="From promise to construction" origin="Sample data, all sectors" className="wide"><Pipeline /></Block>
    </div>
  )
}

function Projection() {
  const f = usePortfolio()
  const [count, setCount] = useState(() => Math.round((f.grounded + f.converted) / 2))
  const filled = { '--filled': `${((count - f.grounded) / (f.proposals - f.grounded)) * 100}%` } as CSSProperties
  return (
    <>
      <p className="projection"><b>${groundedValueAt(count, f).toFixed(1)}</b> billion being built</p>
      <label htmlFor="grounded">{count} of {f.proposals} deals being built, {count - f.grounded} more than today</label>
      <input id="grounded" type="range" min={f.grounded} max={f.proposals} value={count} style={filled} onChange={(e) => setCount(Number(e.target.value))} />
      <p className="note">Uses the average value of a deal still waiting. Real deals vary widely.</p>
    </>
  )
}
