import { useDecisions, usePublicFigures } from '@/data'
import { davosCountdown } from '@/domain/davos'
import { useFriday } from '@/friday/store'
import { Block } from './Block'
import { Stalled } from './Stalled'
import { StateMap } from './StateMap'

/** Decisions first and largest: they are the only thing here that only this reader can do. */
export default function LeadershipReport() {
  const { sectorId, approved, toggleApproved } = useFriday()
  const f = usePublicFigures()
  const waiting = useDecisions().filter((d) => !sectorId || d.sectorId === sectorId)
  return (
    <div className="leadership-report">
      <Block title="Waiting for your word" origin="Sample data" className="decisions">
        {waiting.length ? (
          <ol>
            {waiting.map((d) => {
              const done = approved.includes(d.id)
              return (
                <li key={d.id} className={done ? 'done' : ''}>
                  <span><b>{d.what}</b>{d.why}</span>
                  <button type="button" className={done ? 'button quiet' : 'button'} aria-pressed={done} aria-label={done ? `${d.approvedLabel}. Undo: ${d.what}` : `Approve: ${d.what}`} onClick={() => toggleApproved(d.id)}>{done ? d.approvedLabel : 'Approve'}</button>
                </li>
              )
            })}
          </ol>
        ) : <p>No decisions are waiting in this sector.</p>}
      </Block>
      <Block title="Where they would land" origin="Suggested sites" className="where"><StateMap focus={sectorId} /></Block>
      <Block title="Longest waits" origin="Sample data"><Stalled sectorId={sectorId} limit={2} /></Block>
      <Block title="The state so far" origin="All sectors, November 2026" className="totals">
        <p><b>{f.grounded}</b> of {f.proposals} projects are being built</p>
        <p><b>₹{f.groundedValue}</b> of {f.promisedValue} lakh crore</p>
        <p>{davosCountdown(f.davosOpens, new Date())}</p>
      </Block>
    </div>
  )
}
