import { useEffect, useRef, useState } from 'react'
import { useFriday, type Phase } from '../store'
import { startOrb, type Engine, type Mood } from './engine'

const moodFor = (phase: Phase, docked: boolean): Mood => {
  if (phase === 'thinking') return { busy: 1, wake: 1, spin: 2.6 }
  if (docked) return { busy: phase === 'speaking' ? 0.35 : 0, wake: 1, spin: 0.25 }
  return { busy: phase === 'listening' ? 0.2 : 0, wake: phase === 'asleep' ? 0 : 1, spin: 0.12 }
}

/** Friday's body. One canvas for the whole visit, so she travels between screens instead of being redrawn. */
export function Orb({ docked }: { docked: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Engine | null>(null)
  const [flat, setFlat] = useState(false)
  const { phase, wake, listen, hush, again } = useFriday()

  useEffect(() => {
    const { phase } = useFriday.getState()
    const docked = canvas.current!.dataset.docked === 'true'
    engine.current = startOrb(canvas.current!, moodFor(phase, docked))
    setFlat(!engine.current)
    const quit = useFriday.subscribe((s, before) => {
      if (s.beat !== before.beat) engine.current?.pulse(0.45 + (s.beat % 3) * 0.2)
    })
    return () => {
      quit()
      engine.current?.stop()
    }
  }, [])

  useEffect(() => {
    engine.current?.set(moodFor(phase, docked))
  }, [phase, docked])

  const [label, act] = docked
    ? ['Ask Friday something else', again]
    : phase === 'asleep'
      ? ['Wake Friday', wake]
      : phase === 'listening'
        ? ['Stop listening', hush]
        : ['Talk to Friday', listen]
  return (
    <button type="button" className={`orb${docked ? ' docked' : ''}${flat ? ' flat' : ''}`} aria-label={label} title={docked ? label : undefined} disabled={phase === 'thinking'} onClick={act}>
      <canvas ref={canvas} data-docked={docked} aria-hidden="true" />
    </button>
  )
}
