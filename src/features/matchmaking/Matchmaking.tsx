import { useScene } from '@/muggu/context'
import { Boundary } from '@/shared/Boundary'
import { Chapter } from '@/shared/Chapter'
import { SampleNote } from '@/shared/SampleNote'
import { useSelection } from '@/shared/selection'
import './matchmaking.css'

const ROPE = [0, 1, 2, 3, 4, 5, 6, 7]

export function Matchmaking() {
  return (
    <Chapter id="match" form="match" ink="white" className="flip">
      <h2>Arrive in Davos with the answer</h2>
      <p><b>AI Matchmaking</b> ties what the investor needs to what Andhra already has: a place, a policy and a person.</p>
      <Boundary><Pairs /></Boundary>
    </Chapter>
  )
}

function Pairs() {
  const { sector, investor } = useSelection()
  useScene('match', {
    focus: ROPE,
    labels: [{ dot: 0, text: investor.kind, at: 'above' }, { dot: 7, text: sector.place, at: 'below' }],
  })
  return (
    <>
      <div className="panel pairs" aria-live="polite">
        <h3>{investor.kind} and {sector.place}</h3>
        {sector.matches.map((m) => (
          <div key={m.need} className="row">
            <b>{m.need}</b>
            <svg viewBox="0 0 34 16" aria-hidden="true"><path d="M0 2C12 2 22 14 34 14M0 14C12 14 22 2 34 2" /></svg>
            <span>{m.answer}</span>
          </div>
        ))}
        <p>Policy to quote: {sector.policy}</p>
      </div>
      <SampleNote />
    </>
  )
}
