import { investorLabel } from '@/domain/investor'
import { useScene } from '@/muggu/context'
import { INVESTOR_SLOTS, investorDot, sectorDot } from '@/muggu/forms'
import { Boundary } from '@/shared/Boundary'
import { Chapter } from '@/shared/Chapter'
import { dotHandlers } from '@/shared/dots'
import { SampleNote } from '@/shared/SampleNote'
import { useSelection } from '@/shared/selection'
import './investors.css'

export function Investors() {
  return (
    <Chapter id="investors" form="investors" ink="red">
      <h2>Know who is ready to invest</h2>
      <p><b>Investor Intelligence</b> hangs the world on seven strings, one for each priority sector. Pick a string. The rest of this page follows your choice.</p>
      <Boundary><Ranking /></Boundary>
    </Chapter>
  )
}

function Ranking() {
  const { sectors, sector, sectorIndex, investor, investorIndex, select } = useSelection()
  const top = sector.investors.slice(0, INVESTOR_SLOTS)
  useScene('investors', {
    ...dotHandlers(sectors, select),
    focus: [sectorDot(sectorIndex), ...top.map((_, k) => investorDot(sectorIndex, k))],
    labels: [{ dot: investorDot(sectorIndex, investorIndex), text: investorLabel(investor), at: sectorIndex > 3 ? 'left' : 'right' }],
  })
  return (
    <>
      <div className="chips" role="group" aria-label="Priority sector">
        {sectors.map((s) => (
          <button key={s.id} type="button" aria-pressed={s === sector} onClick={() => select(s.id)}>{s.name}</button>
        ))}
      </div>
      <div className="panel ranked" role="group" aria-label="Investors ranked by fit">
        {top.map((i) => (
          <button key={i.id} type="button" className="row" aria-pressed={i === investor} aria-label={`${investorLabel(i)}, fit ${i.fit} out of 100`} onClick={() => select(sector.id, i.id)}>
            <span>{investorLabel(i)}</span>
            <span className="bar"><i style={{ width: `${i.fit}%` }} /></span>
            <em>{i.fit}</em>
          </button>
        ))}
      </div>
      <SampleNote />
    </>
  )
}
