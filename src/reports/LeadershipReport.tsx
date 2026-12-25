import { useDecisions, usePortfolio } from '@/data'
import { davosCountdown } from '@/domain/davos'
import { useFriday } from '@/friday/store'
import { Block } from './Block'
import { Stalled } from './Stalled'
import { WorldMap } from './WorldMap'

/** Decisions first and largest: they are the only thing here that only this reader can do. */
export default function LeadershipReport() {
  const { sectorId, approved, toggleApproved } = useFriday()
  const f = usePortfolio()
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
      <Block title="Where to land them" origin="Suggested sites, sample data" className="where"><WorldMap focus={sectorId} /></Block>
      <Block title="Longest waits" origin="Sample data"><Stalled sectorId={sectorId} limit={2} /></Block>
      <Block title="The portfolio so far" origin="Sample data, all sectors" className="totals">
        <p><b>{f.grounded}</b> of {f.proposals} deals are being built</p>
        <p><b>${f.groundedValue}</b> of {f.promisedValue} billion at work</p>
        <p>{davosCountdown(f.davosOpens, new Date())}</p>
      </Block>
    </div>
  )
}
