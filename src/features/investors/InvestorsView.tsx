import { useSectors, useSignals } from '@/data'
import { investorLabel } from '@/domain/investor'
import { Panel } from '@/shared/Panel'
import { SectorPicker } from '@/shared/SectorPicker'
import { useInvestor, useWorkspace } from '@/shared/store'
import { EvidenceGraph } from './EvidenceGraph'
import './investors.css'

export default function InvestorsView() {
  const sectors = useSectors()
  const signals = useSignals()
  const { sector, investor } = useInvestor()
  const selectInvestor = useWorkspace((s) => s.selectInvestor)
  const signal = signals.find((s) => s.investorId === investor.id)
  const { decides, wants, worry } = sector.profile
  return (
    <>
      <div className="page-head">
        <h1>Investors</h1>
        <div className="controls"><SectorPicker id="investor-sector" label="Sector" value={sector.id} onChange={(id) => selectInvestor(id ?? sectors[0].id)} /></div>
      </div>
      <div className="investor-grid">
        <Panel title="Ranked by fit" origin="Sample data">
          <div className="ranking" role="group" aria-label="Investors ranked by fit">
            {sector.investors.map((i) => (
              <button key={i.id} type="button" aria-pressed={i === investor} aria-label={`${investorLabel(i)}, fit ${i.fit} out of 100`} onClick={() => selectInvestor(sector.id, i.id)}>
                <span>{investorLabel(i)}</span><b>{i.fit}</b><i style={{ width: `${i.fit}%` }} />
              </button>
            ))}
          </div>
        </Panel>
        <Panel title={investorLabel(investor)} origin="Sample data">
          <dl className="facts large" aria-live="polite">
            <div><dt>Who decides</dt><dd>{decides}</dd></div>
            <div><dt>What they want</dt><dd>{wants}</dd></div>
            <div><dt>What worries them</dt><dd>{worry}</dd></div>
            <div><dt>Latest signal</dt><dd>{signal ? `${signal.what} (${signal.when?.toLowerCase()})` : 'None linked to this investor'}</dd></div>
          </dl>
          <p className="actions"><a className="button" href="#meeting">Prepare meeting</a></p>
        </Panel>
      </div>
      <Panel title="Why Andhra Pradesh fits" origin="Sample data"><EvidenceGraph sector={sector} investor={investor} signal={signal} /></Panel>
    </>
  )
}
