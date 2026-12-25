import { investorLabel } from '@/domain/investor'
import { useScene } from '@/muggu/context'
import { Boundary } from '@/shared/Boundary'
import { Chapter } from '@/shared/Chapter'
import { SampleNote } from '@/shared/SampleNote'
import { useSelection } from '@/shared/selection'
import './ceo.css'

/** The four corners of the diamond. */
const CORNER = { top: 0, left: 21, bottom: 42, right: 63 }

export function Ceo() {
  return (
    <Chapter id="ceo" form="ceo" ink="red">
      <h2>Understand the person who decides</h2>
      <p><b>CEO Intelligence</b> reads speeches, filings and hiring, then ties the facts together until one clear picture is left.</p>
      <Boundary><Dossier /></Boundary>
    </Chapter>
  )
}

function Dossier() {
  const { sector: { profile }, investor } = useSelection()
  useScene('ceo', {
    lit: Object.values(CORNER),
    labels: [
      { dot: CORNER.top, text: investor.kind, at: 'below' },
      { dot: CORNER.left, text: 'Who decides', at: 'above' },
      { dot: CORNER.right, text: 'What they want', at: 'above' },
      { dot: CORNER.bottom, text: 'What worries them', at: 'above' },
    ],
  })
  const facts = [['Investor', investorLabel(investor)], ['Who decides', profile.decides], ['What they want', profile.wants], ['What worries them', profile.worry]]
  return (
    <>
      <dl className="panel dossier" aria-live="polite">
        {facts.map(([term, fact]) => <div key={term}><dt>{term}</dt><dd>{fact}</dd></div>)}
      </dl>
      <SampleNote />
    </>
  )
}
