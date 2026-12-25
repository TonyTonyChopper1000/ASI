import { useState } from 'react'
import { useDecisions } from '@/data'
import { useScene } from '@/muggu/context'
import type { Label } from '@/muggu/engine'
import { TOWNS } from '@/muggu/towns'
import { Boundary } from '@/shared/Boundary'
import { Chapter } from '@/shared/Chapter'
import { SampleNote } from '@/shared/SampleNote'
import './leadership.css'

const townDot = (name: string) => TOWNS.findIndex(([town]) => town === name)
const LABELS: Label[] = (
  [['Amaravati', 'left'], ['Visakhapatnam', 'right'], ['Sri City', 'right'], ['Lepakshi', 'above'], ['Krishnapatnam', 'right']] as const
).map(([text, at]) => ({ dot: townDot(text), text, at }))

export function Leadership() {
  return (
    <Chapter id="map" form="map" ink="gold">
      <h2>Three decisions this morning, not three hundred files</h2>
      <p><b>Leadership Dashboard</b> puts the whole state on one screen, and brings forward only what needs a leader’s word.</p>
      <Boundary><Decisions /></Boundary>
    </Chapter>
  )
}

function Decisions() {
  const decisions = useDecisions()
  const [approved, setApproved] = useState<ReadonlySet<string>>(new Set())
  const toggle = (id: string) => setApproved((was) => (was.has(id) ? new Set([...was].filter((x) => x !== id)) : new Set([...was, id])))
  useScene('map', {
    lit: [townDot('Amaravati'), ...decisions.filter((d) => approved.has(d.id)).map((d) => townDot(d.town))],
    labels: LABELS,
    tip: (dot) => TOWNS[dot][0],
  })
  return (
    <>
      <div className="panel decisions">
        {decisions.map((d) => {
          const done = approved.has(d.id)
          return (
            <div key={d.id} className="row">
              <span><b>{d.what}</b>{d.why}</span>
              <button type="button" aria-pressed={done} aria-label={done ? `${d.approvedLabel}. Undo: ${d.what}` : `Approve: ${d.what}`} onClick={() => toggle(d.id)}>
                {done ? d.approvedLabel : 'Approve'}
              </button>
            </div>
          )
        })}
      </div>
      <SampleNote />
    </>
  )
}
