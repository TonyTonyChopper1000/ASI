import { useState } from 'react'
import { MEETING_MINUTES, STEPS, stepAt } from '@/domain/briefing'
import { useScene } from '@/muggu/context'
import { Boundary } from '@/shared/Boundary'
import { Chapter } from '@/shared/Chapter'
import { SampleNote } from '@/shared/SampleNote'
import { useSelection } from '@/shared/selection'
import { Slider } from '@/shared/Slider'
import './meeting.css'

export function Meeting() {
  return (
    <Chapter id="meeting" form="meeting" ink="white" className="flip">
      <h2>Win the thirty minutes</h2>
      <p><b>Meeting Copilot</b> gives the minister one page, timed to the minute. Drag through the meeting.</p>
      <Boundary><Brief /></Boundary>
    </Chapter>
  )
}

function Brief() {
  const { sector } = useSelection()
  const [minute, setMinute] = useState(12)
  const current = STEPS[stepAt(minute)]
  useScene('meeting', {
    lit: Array.from({ length: minute }, (_, i) => i),
    labels: [{ dot: Math.max(0, minute - 1), text: current.name, at: 'above' }],
    onPick: (dot) => dot < MEETING_MINUTES && setMinute(dot + 1),
  })
  return (
    <>
      <div className="panel brief">
        <label htmlFor="minute">Minute {minute} of {MEETING_MINUTES}</label>
        <Slider id="minute" min={0} max={MEETING_MINUTES} value={minute} onChange={setMinute} />
        <div className="steps" role="group" aria-label="Parts of the meeting">
          {STEPS.map((s) => <button key={s.name} type="button" aria-pressed={s === current} onClick={() => setMinute(s.from)}>{s.name}</button>)}
        </div>
        <div aria-live="polite">
          <p className="say">{current.say(sector.profile)}</p>
          <p>{current.tip}</p>
        </div>
      </div>
      <SampleNote />
    </>
  )
}
