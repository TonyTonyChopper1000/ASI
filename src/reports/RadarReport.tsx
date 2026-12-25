import { useSectors, useSignalFeed } from '@/data'
import { feedLabel, seenLabel, signalName } from '@/domain/signal'
import { useFriday } from '@/friday/store'
import { RadarChart } from './RadarChart'
import { Urgency } from './Urgency'

/** The field on the left, the chosen signal and the queue behind it on the right. */
export default function RadarReport() {
  const feed = useSignalFeed()
  const { signals } = feed
  const sectors = useSectors()
  const { sectorId, signalId, openSignal, ask } = useFriday()
  const listed = signals.filter((s) => !sectorId || s.sectorId === sectorId)
  const chosen = listed.find((s) => s.id === signalId) ?? listed.at(0)
  const sector = sectors.find((s) => s.id === chosen?.sectorId)
  const investor = sector?.investors.find((i) => i.id === chosen?.investorId)
  return (
    <div className="radar-report">
      <RadarChart signals={signals} sectors={sectors} focus={sectorId} selectedId={chosen?.id} onSelect={openSignal} />
      <div className="side">
        {chosen && sector ? (
          <section className="block chosen-signal" aria-live="polite">
            <p className="meta"><Urgency level={chosen.urgency} /> {sector.name}</p>
            <h2>{signalName(chosen, sectors)}</h2>
            <p className="lead">{chosen.what}.</p>
            <dl className="facts">
              <div><dt>{chosen.url ? 'Suggested move' : 'Next move'}</dt><dd>{chosen.move}</dd></div>
              <div><dt>{chosen.url ? 'Suggested site' : 'Best site'}</dt><dd>{sector.place}</dd></div>
              <div><dt>Read in</dt><dd>{chosen.source}, {seenLabel(chosen, new Date()).toLowerCase()}</dd></div>
            </dl>
            {chosen.url && <a className="button" href={chosen.url} target="_blank" rel="noreferrer">Read the article</a>}
            {investor && <button type="button" className="button" onClick={() => ask(`Prepare me for the meeting with the ${investor.kind}`)}>Prepare the meeting</button>}
          </section>
        ) : <p>No signals in this sector yet.</p>}
        <section className="block queue">
          <div className="block-head"><h2>{listed.length} signals</h2><span>{feedLabel(feed)}</span></div>
          <ol>
            {listed.map((s) => (
              <li key={s.id}>
                <button type="button" aria-pressed={s === chosen} onClick={() => openSignal(s.id)}>
                  <span className={`number ${s.urgency}`}>{signals.indexOf(s) + 1}</span>
                  <span><b>{signalName(s, sectors)}</b>{s.what}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}
