import { useState } from 'react'
import { briefText, MEETING_MINUTES, STEPS } from '@/domain/briefing'
import { investorLabel } from '@/domain/investor'
import { useInvestor } from '@/friday/store'

/** Thirty minutes from left to right, so it can be followed at a glance during the meeting. */
export default function MeetingReport() {
  const { sector, investor } = useInvestor()
  const [copied, setCopied] = useState<{ text: string; ok: boolean } | null>(null)
  const text = briefText(`Meeting brief: ${investorLabel(investor)}`, sector.profile)
  const status = copied?.text === text ? copied : null
  const copy = () => navigator.clipboard.writeText(text).then(() => setCopied({ text, ok: true }), () => setCopied({ text, ok: false }))
  return (
    <section className="block meeting-report">
      <div className="block-head"><h2>{investorLabel(investor)}</h2><span>Sample data</span></div>
      <ol>
        {STEPS.map((s, i) => (
          <li key={s.name}>
            <p className="clock"><b>{s.from}</b> to {STEPS[i + 1]?.from ?? MEETING_MINUTES} min</p>
            <h3>{s.name}</h3>
            <p className="line">{s.say(sector.profile)}</p>
            <p className="tip">{s.tip}</p>
          </li>
        ))}
      </ol>
      <p className="after">
        <button type="button" className="button" onClick={copy}>{status?.ok ? 'Copied' : 'Copy brief'}</button>
        {status?.ok === false && <span role="alert">The browser blocked copying. Select the text instead.</span>}
      </p>
    </section>
  )
}
