import { useInvestorNews } from '@/data'
import { useInvestor } from '@/friday/store'
import { Block } from './Block'
import { EvidenceGraph } from './EvidenceGraph'

export default function MatchReport() {
  const { sector, investor } = useInvestor()
  const signal = useInvestorNews().find((s) => s.investorId === investor.id)
  return (
    <Block title="From their news to your proposal" origin="Sample data. Point at any step to trace it." className="match-report">
      <EvidenceGraph sector={sector} investor={investor} signal={signal} />
    </Block>
  )
}
