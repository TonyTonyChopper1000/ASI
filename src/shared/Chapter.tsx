import { useEffect, useRef, type ReactNode } from 'react'
import { useMuggu } from '@/muggu/context'
import type { Ink } from '@/muggu/engine'
import type { FormKey } from '@/muggu/forms'

interface Props {
  id: string
  form: FormKey
  ink: Ink
  className?: string
  children: ReactNode
}

/** One full-height colour band: the drawing on one side, the module on the other. */
export function Chapter({ id, form, ink, className = '', children }: Props) {
  const engine = useMuggu()
  const element = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => engine.addBand({ key: form, ink, element: element.current!, stage: stage.current! }), [engine, form, ink])
  return (
    <section ref={element} id={id} className={`chapter ${ink} ${className}`}>
      <div ref={stage} className="stage" />
      <div className="copy">{children}</div>
    </section>
  )
}
