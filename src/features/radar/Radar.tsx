import { useState } from 'react'
import { useSectors, useSignals } from '@/data'
import type { Signal } from '@/domain/types'
import { useScene } from '@/muggu/context'
import { Boundary } from '@/shared/Boundary'
import { Chapter } from '@/shared/Chapter'
import { SampleNote } from '@/shared/SampleNote'
import { useSelectionStore } from '@/shared/selection'
import './radar.css'

export function Radar() {
  return (
    <Chapter id="radar" form="radar" ink="red">
      <h2>Hear it before other states do</h2>
      <p><b>Opportunity Radar</b> listens to investment news worldwide and keeps what Andhra can act on. The closer to the centre, the sooner you should move.</p>
      <Boundary><Signals /></Boundary>
    </Chapter>
  )
}

function Signals() {
  const signals = useSignals()
  const sectors = useSectors()
  const select = useSelectionStore((s) => s.select)
  const [openId, setOpenId] = useState<string | null>(null)
  const open = signals.find((s) => s.id === openId) ?? signals.at(0)
  const choose = (signal: Signal) => {
    setOpenId(signal.id)
    select(signal.sectorId)
  }
  useScene('radar', {
    lit: signals.map((s) => s.distance),
    focus: open && [open.distance],
    labels: open && [{ dot: open.distance, text: sectors.find((s) => s.id === open.sectorId)?.name ?? '', at: 'below' }],
    tip: (dot) => signals.find((s) => s.distance === dot)?.when,
    onPick: (dot) => {
      const signal = signals.find((s) => s.distance === dot)
      if (signal) choose(signal)
    },
  })
  return (
    <>
      <div className="panel signals" role="group" aria-label="Signals">
        {signals.map((s) => (
          <button key={s.id} type="button" className="row" aria-pressed={s === open} onClick={() => choose(s)}>
            <span>{s.when}</span>
            <span><b>{s.what}</b><i>{s.move}</i></span>
          </button>
        ))}
      </div>
      <SampleNote />
    </>
  )
}
