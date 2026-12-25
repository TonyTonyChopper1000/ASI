import { useEffect, useRef, useState } from 'react'
import { investorLabel } from '@/domain/investor'
import type { Sector, Signal } from '@/domain/types'
import { placeSignals, polar, RADIUS, RINGS, wedge } from './layout'
import './radar.css'

interface Props {
  signals: Signal[]
  sectors: Sector[]
  selectedId?: string
  /** Sector to bring forward. The others stay in place, dimmed. */
  focus: string | null
  onSelect: (id: string) => void
}

export function RadarChart({ signals, sectors, selectedId, focus, onSelect }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  const [hover, setHover] = useState<string | null>(null)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setCompact(entry.contentRect.width < 560))
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])

  const placed = placeSignals(signals, sectors)
  const width = compact ? 800 : 930
  const height = compact ? 660 : 624
  const size = compact ? 27 : 17
  const pointed = placed.find((p) => p.signal.id === hover)
  const investor = pointed && sectors.find((s) => s.id === pointed.signal.sectorId)?.investors.find((i) => i.id === pointed.signal.investorId)

  return (
    <div ref={box} className={compact ? 'radar compact' : 'radar'}>
      <svg viewBox={`${-width / 2} ${-height / 2} ${width} ${height}`} role="group" aria-label="Radar of investment signals. The closer to the centre, the sooner to act.">
        {[...RINGS].reverse().map((r) => <circle key={r.urgency} r={r.outer} className={`ring ${r.urgency}`} />)}
        <g className="sweep" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = polar(RADIUS, -i * 0.1)
            const b = polar(RADIUS, -(i + 1) * 0.1)
            return <path key={i} d={`M0 0L${a.x} ${a.y}A${RADIUS} ${RADIUS} 0 0 0 ${b.x} ${b.y}Z`} opacity={0.42 - i * 0.07} />
          })}
        </g>
        {sectors.map((s, i) => {
          const { start, middle } = wedge(i, sectors.length)
          const end = polar(RADIUS, start)
          const at = polar(RADIUS + (compact ? 14 : 20), middle)
          const side = Math.cos(middle)
          return (
            <g key={s.id} opacity={focus && focus !== s.id ? 0.4 : 1}>
              <line x2={end.x} y2={end.y} className="spoke" />
              <text x={at.x} y={at.y + Math.sin(middle) * 10} className="sector" textAnchor={Math.abs(side) < 0.2 ? 'middle' : side > 0 ? 'start' : 'end'} dominantBaseline="middle">
                {compact ? s.shortName : s.name}
              </text>
            </g>
          )
        })}
        {!compact && RINGS.map((r) => <text key={r.urgency} y={-r.outer + 20} className="ring-name" textAnchor="middle">{r.name}</text>)}
        {placed.map(({ signal: s, number, x, y }) => (
          <g
            key={s.id}
            transform={`translate(${x} ${y})`}
            className={`blip ${s.urgency}`}
            opacity={focus && focus !== s.sectorId ? 0.22 : 1}
            role="button"
            tabIndex={0}
            aria-pressed={s.id === selectedId}
            aria-label={`Signal ${number}, ${RINGS.find((r) => r.urgency === s.urgency)?.name}: ${s.what}`}
            onClick={() => onSelect(s.id)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return
              e.preventDefault()
              onSelect(s.id)
            }}
            onPointerEnter={() => setHover(s.id)}
            onPointerLeave={() => setHover(null)}
            onFocus={() => setHover(s.id)}
            onBlur={() => setHover(null)}
          >
            <circle r={size + 9} className="target" />
            {s.id === selectedId && <circle r={size + 6} className="chosen" />}
            <circle r={size} className="mark" />
            <text textAnchor="middle" dominantBaseline="central">{number}</text>
          </g>
        ))}
      </svg>
      {compact && <p className="ring-key">{RINGS.map((r) => <span key={r.urgency} className={`urgency ${r.urgency}`}>{r.name}</span>)}</p>}
      {pointed && investor && (
        <div className="tooltip" style={{ left: `${Math.min(78, Math.max(22, 50 + (pointed.x / width) * 100))}%`, top: `${50 + ((pointed.y - size - 8) / height) * 100}%` }}>
          <b>{investorLabel(investor)}</b>
          {pointed.signal.what}
        </div>
      )}
    </div>
  )
}
