import { useInvestorNews } from '@/data'
import { investorLabel } from '@/domain/investor'
import { useInvestor } from '@/friday/store'
import { Block } from './Block'

/** What to know about the person across the table, ending in the sentence to open with. */
export default function CeoReport() {
  const { sector, investor } = useInvestor()
  const signal = useInvestorNews().find((s) => s.investorId === investor.id)
  const { wants, worry, decides, opener } = sector.profile
  return (
    <div className="ceo-report">
      <Block title="Say this first" origin="Sample data" className="opener"><blockquote>{opener}</blockquote></Block>
      <Block title="Wants" origin={investorLabel(investor)}><p>{wants}</p></Block>
      <Block title="Worries about" origin="Raise it before they do"><p>{worry}</p></Block>
      <Block title="Who decides" origin="Address both"><p>{decides}</p></Block>
      <Block title="Last move" origin={signal?.source ?? 'Signals'}><p>{signal?.what ?? 'No linked signal'}</p></Block>
    </div>
  )
}
