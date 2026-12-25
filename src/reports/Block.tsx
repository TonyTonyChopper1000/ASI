import type { ReactNode } from 'react'
import { Boundary } from '@/shared/Boundary'

interface Props {
  title: string
  /** Where the content comes from, so nobody mistakes sample data for live data. */
  origin: string
  className?: string
  children: ReactNode
}

export const Block = ({ title, origin, className = '', children }: Props) => (
  <section className={`block ${className}`}>
    <div className="block-head"><h2>{title}</h2><span>{origin}</span></div>
    <Boundary>{children}</Boundary>
  </section>
)
