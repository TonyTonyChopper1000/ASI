import { useInvestorNews, useSectors } from '@/data'
import { investorLabel } from '@/domain/investor'
import { useFriday, useInvestor } from '@/friday/store'
import { Block } from './Block'

const SHOWN = 8

/** An order of approach. Position carries the ranking, so the page reads as a list of calls to make. */
export default function InvestorsReport() {
  const sectors = useSectors()
  const signals = useInvestorNews()
  const { sectorId, setInvestor, ask } = useFriday()
  const chosen = useInvestor()
  const ranked = sectors
    .filter((s) => !sectorId || s.id === sectorId)
    .flatMap((sector) => sector.investors.map((investor) => ({ sector, investor })))
    .sort((a, b) => b.investor.fit - a.investor.fit)
    .slice(0, SHOWN)
  const signal = signals.find((s) => s.investorId === chosen.investor.id)
  const { profile, place } = chosen.sector
  return (
    <div className="investors-report">
      <Block title="Meet in this order" origin="Sample data">
        <ol className="order">
          {ranked.map(({ sector, investor }) => (
            <li key={investor.id}>
              <button type="button" aria-pressed={investor.id === chosen.investor.id} onClick={() => setInvestor(investor.id)}>
                <span><b>{investorLabel(investor)}</b>{sector.name}</span>
                <span className="fit"><i style={{ width: `${investor.fit}%` }} /></span>
                <strong aria-label={`Fit ${investor.fit} out of 100`}>{investor.fit}</strong>
              </button>
            </li>
          ))}
        </ol>
      </Block>
      <section className="block spotlight" aria-live="polite">
        <p className="score" aria-hidden="true">{chosen.investor.fit}</p>
        <h2>{investorLabel(chosen.investor)}</h2>
        <dl className="facts">
          <div><dt>Why now</dt><dd>{signal?.what ?? 'No linked signal'}</dd></div>
          <div><dt>They want</dt><dd>{profile.wants}</dd></div>
          <div><dt>Bring</dt><dd>{profile.offer}</dd></div>
          <div><dt>Best site</dt><dd>{place}</dd></div>
        </dl>
        <button type="button" className="button" onClick={() => ask(`Prepare me for the meeting with the ${chosen.investor.kind}`)}>Prepare the meeting</button>
      </section>
    </div>
  )
}
