import { useState } from 'react'
import { usePublicFigures } from '@/data'
import { briefText, MEETING_MINUTES, STEPS } from '@/domain/briefing'
import { davosCountdown } from '@/domain/davos'
import { investorLabel } from '@/domain/investor'
import { useInvestor } from '@/shared/store'
import './meeting.css'

export default function MeetingView() {
  const { sector, investor } = useInvestor()
  const { davosOpens } = usePublicFigures()
  const [copied, setCopied] = useState<{ text: string; ok: boolean } | null>(null)
  const text = briefText(`Meeting brief: ${investorLabel(investor)}`, sector.profile)
  const status = copied?.text === text ? copied : null
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied({ text, ok: true })
    } catch {
      setCopied({ text, ok: false })
    }
  }
  return (
    <>
      <div className="page-head">
        <div><h1>Meeting brief</h1><p>{investorLabel(investor)}. {davosCountdown(davosOpens, new Date())}.</p></div>
        <div className="controls">
          <a className="button quiet" href="#investors">Change investor</a>
          <button type="button" className="button" onClick={copy}>{status?.ok ? 'Copied' : 'Copy brief'}</button>
        </div>
      </div>
      {status?.ok === false && <p role="alert">The browser blocked copying. Select the text below instead.</p>}
      <section className="panel">
        <div className="panel-head"><h2>{MEETING_MINUTES} minutes, five moves</h2><span>Sample data</span></div>
        <div className="minutes" aria-hidden="true">
          {STEPS.map((s, i) => <span key={s.name} style={{ flexGrow: (STEPS[i + 1]?.from ?? MEETING_MINUTES) - s.from }}>{s.from}</span>)}
        </div>
        <ol className="moves">
          {STEPS.map((s, i) => (
            <li key={s.name}>
              <span>{s.from} to {STEPS[i + 1]?.from ?? MEETING_MINUTES} min</span>
              <b>{s.name}</b>
              <div><p className="say">{s.say(sector.profile)}</p><p>{s.tip}</p></div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
