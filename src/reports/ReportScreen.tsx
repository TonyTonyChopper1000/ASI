import { useEffect, useRef } from 'react'
import { useSectors } from '@/data'
import { investorLabel } from '@/domain/investor'
import { NEXT, questionFor } from '@/domain/questions'
import type { ReportId } from '@/domain/types'
import { AskBox } from '@/friday/AskBox'
import { Caption } from '@/friday/Caption'
import { useFriday, useInvestor } from '@/friday/store'
import { Boundary } from '@/shared/Boundary'
import { REPORTS } from '.'
import { FindNode } from './knowledge/FindNode'
import { Sources } from './Sources'

/** Every report reads the same way: the question, the answer in one breath, the evidence, then what to ask next. */
export function ReportScreen({ report }: { report: ReportId }) {
  const { line, said, heard, ask } = useFriday()
  const { View, scope } = REPORTS[report]
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [report])
  const question = questionFor(report)
  return (
    <div className={`report ${report}-screen`}>
      <header>
        <div className="answer">
          <p>{heard || question.ask}</p>
          <h1 ref={heading} tabIndex={-1}>{line ? <Caption line={line} said={said} /> : question.name}</h1>
        </div>
        <div className="tools">
          <AskBox />
          <Boundary>{{ sector: <SectorPicker />, investor: <InvestorPicker />, graph: <FindNode /> }[scope]}</Boundary>
        </div>
      </header>
      <main>
        <Boundary key={report}><View /></Boundary>
      </main>
      <nav aria-label="Ask next">
        {NEXT[report].map((id) => <button key={id} type="button" onClick={() => ask(questionFor(id).ask)}><span>{questionFor(id).name}</span>{questionFor(id).ask}</button>)}
      </nav>
      <Sources />
    </div>
  )
}

function SectorPicker() {
  const sectors = useSectors()
  const { sectorId, setSector } = useFriday()
  return (
    <select id="scope" aria-label="Sector" value={sectorId ?? ''} onChange={(e) => setSector(e.target.value || null)}>
      <option value="">All sectors</option>
      {sectors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
    </select>
  )
}

function InvestorPicker() {
  const sectors = useSectors()
  const { investor } = useInvestor()
  const setInvestor = useFriday((s) => s.setInvestor)
  return (
    <select id="scope" aria-label="Investor" value={investor.id} onChange={(e) => setInvestor(e.target.value)}>
      {sectors.map((s) => <optgroup key={s.id} label={s.name}>{s.investors.map((i) => <option key={i.id} value={i.id}>{investorLabel(i)}</option>)}</optgroup>)}
    </select>
  )
}
