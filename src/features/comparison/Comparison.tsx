import { useServiceGroups } from '@/data'
import { Boundary } from '@/shared/Boundary'
import './comparison.css'

const STAGES = ['Find', 'Understand', 'Meet', 'Sign', 'Build']

export function Comparison() {
  return (
    <section id="compare" className="dark plain">
      <h2>Others stop at the report. Muggu stops at the ribbon.</h2>
      <p>The world’s best research services help you know. A state also has to meet, sign and build.</p>
      <Boundary><Lanes /></Boundary>
      <p className="small">Our reading of each company’s primary offering, not a test of their products.</p>
    </section>
  )
}

function Lanes() {
  const groups = useServiceGroups()
  return (
    <div className="lanes">
      <div className="lane heads"><span /><div>{STAGES.map((s) => <span key={s}>{s}</span>)}</div></div>
      {groups.map((g) => (
        <div key={g.names} className="lane">
          <div><b>{g.names}</b><span>{g.offering}</span></div>
          <Weave reach={g.reach} />
        </div>
      ))}
      <div className="lane ours">
        <div><b>Muggu</b><span>All the way to the opening day</span></div>
        <Weave reach={STAGES.length} bold />
      </div>
    </div>
  )
}

/** A woven line that runs out where the service does. */
function Weave({ reach, bold = false }: { reach: number; bold?: boolean }) {
  const height = bold ? 52 : 34
  const swing = bold ? 34 : 18
  const strand = (first: number) =>
    Array.from({ length: reach * 2 }, (_, i) => `Q${i * 50 + 25} ${height / 2 + (i % 2 ? -first : first) * swing} ${i * 50 + 50} ${height / 2}`).join('')
  const start = `M0 ${height / 2}`
  return (
    <svg viewBox={`0 0 500 ${height}`} preserveAspectRatio="none" role="img" aria-label={`Covers: ${STAGES.slice(0, reach).join(', ')}`}>
      <path d={start + strand(-1) + start + strand(1)} fill="none" stroke="currentColor" strokeWidth={bold ? 4 : 2} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
