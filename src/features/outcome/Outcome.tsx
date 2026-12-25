import { useState } from 'react'
import { usePublicFigures } from '@/data'
import { groundedValueAt } from '@/domain/outcome'
import { Boundary } from '@/shared/Boundary'
import { Slider } from '@/shared/Slider'
import { Seeds } from './Seeds'
import './outcome.css'

export function Outcome() {
  return (
    <section id="win" className="chapter red">
      <Boundary><Projection /></Boundary>
    </section>
  )
}

function Projection() {
  const f = usePublicFigures()
  const [count, setCount] = useState(() => Math.round(f.grounded + (f.proposals - f.grounded) * 0.31))
  const value = groundedValueAt(count, f)
  const extra = count - f.grounded
  const message =
    extra === 0 ? 'This is where Andhra stands today.'
    : count === f.proposals ? 'Every promise kept.'
    : `${extra} more than today, worth about ₹${(value - f.groundedValue).toFixed(1)} lakh crore. No new MoU needed.`
  return (
    <>
      <Seeds total={f.proposals} grounded={f.grounded} count={count} />
      <div className="copy">
        <h2>How Andhra wins</h2>
        <p>Each dot is one of the {f.proposals} proposals. Turmeric dots are already grounded. Drag to add the white ones.</p>
        <p className="big"><output htmlFor="more">₹{value.toFixed(1)}</output><span>lakh crore being built</span></p>
        <label htmlFor="more">{count} projects grounded</label>
        <Slider id="more" min={f.grounded} max={f.proposals} value={count} onChange={setCount} />
        <p className="gain" aria-live="polite">{message}</p>
        <p className="small">Uses the average value of a project still waiting. Real projects vary widely.</p>
      </div>
    </>
  )
}
