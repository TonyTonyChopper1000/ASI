import { usePublicFigures, useStalledCommitments } from '@/data'
import { useScene } from '@/muggu/context'
import { Boundary } from '@/shared/Boundary'
import { Chapter } from '@/shared/Chapter'
import { SampleNote } from '@/shared/SampleNote'
import { towerScene } from './tower'
import './commitments.css'

export function Commitments() {
  return (
    <Chapter id="tracker" form="tracker" ink="gold">
      <Boundary><Tracker /></Boundary>
    </Chapter>
  )
}

function Tracker() {
  const figures = usePublicFigures()
  const stalled = useStalledCommitments()
  useScene('tracker', towerScene(figures))
  return (
    <>
      <h2>{figures.grounded} projects are grounded. {figures.proposals - figures.grounded} are waiting.</h2>
      <p><b>MoU Tracker</b> follows each promise from handshake to first salary, and says what is holding it up. The tower shows all {figures.proposals} proposals in true proportion.</p>
      <div className="panel stalled">
        {stalled.map((s) => (
          <div key={s.id} className="row">
            <span><b>{s.investor}</b>{s.stage}. {s.blocker}. With {s.owner}.</span>
            <em>{s.daysStuck}<small>days stuck</small></em>
          </div>
        ))}
      </div>
      <SampleNote />
    </>
  )
}
