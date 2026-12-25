import type { ReactNode } from 'react'
import { Boundary } from './Boundary'

interface Props {
  title: string
  /** Where the content comes from. Shown so nobody mistakes sample data for live data. */
  origin: string
  className?: string
  children: ReactNode
}

export function Panel({ title, origin, className = '', children }: Props) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-head"><h2>{title}</h2><span>{origin}</span></div>
      <Boundary>{children}</Boundary>
    </section>
  )
}
