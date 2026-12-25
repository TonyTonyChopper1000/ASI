import { useSectors } from '@/data'
import { seenLabel, signalName } from '@/domain/signal'
import type { Signal } from '@/domain/types'
import { useWorkspace } from '@/shared/store'
import { RINGS } from './layout'

/** Everything known about one signal, and the way into its investor. */
export function SignalCard({ signal }: { signal: Signal }) {
  const sectors = useSectors()
  const sector = sectors.find((s) => s.id === signal.sectorId)
  const investor = sector?.investors.find((i) => i.id === signal.investorId)
  const selectInvestor = useWorkspace((s) => s.selectInvestor)
  if (!sector) return null
  const open = () => selectInvestor(sector.id, investor?.id)
  return (
    <div className="signal-card" aria-live="polite">
      <p className="meta"><Urgency of={signal} /> {sector.name}</p>
      <h3>{signalName(signal, sectors)}</h3>
      <p className="lead">{signal.what}.</p>
      <dl className="facts">
        <div><dt>{signal.url ? 'Suggested move' : 'Next move'}</dt><dd>{signal.move}</dd></div>
        <div><dt>Best site</dt><dd>{sector.place}</dd></div>
        {investor && <div><dt>Fit</dt><dd>{investor.fit} out of 100</dd></div>}
        <div><dt>Read in</dt><dd>{signal.source}, {seenLabel(signal, new Date()).toLowerCase()}</dd></div>
      </dl>
      <p className="actions">
        {signal.url && <a className="button" href={signal.url} target="_blank" rel="noreferrer">Read the article</a>}
        {investor && <a className="button" href="#investors" onClick={open}>Open investor</a>}
        {investor && <a className="button quiet" href="#meeting" onClick={open}>Prepare meeting</a>}
      </p>
    </div>
  )
}

export const Urgency = ({ of }: { of: Signal }) => (
  <span className={`urgency ${of.urgency}`}>{RINGS.find((r) => r.urgency === of.urgency)?.name}</span>
)
