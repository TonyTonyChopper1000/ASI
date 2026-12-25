import { useEffect, useRef, useState, type ReactNode } from 'react'
import { MugguContext } from './context'
import { MugguEngine } from './engine'

export function MugguProvider({ children }: { children: ReactNode }) {
  const [engine] = useState(() => new MugguEngine())
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => engine.attach(canvas.current!), [engine])
  return (
    <MugguContext value={engine}>
      <canvas ref={canvas} className="thread" aria-hidden="true" />
      {children}
    </MugguContext>
  )
}
