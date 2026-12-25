import { useSectors, useSignals } from '@/data'
import { CITIES, GRID, LAND } from '@/domain/world'

const CELL = 12
const at = (lon: number, lat: number) => ({ x: ((lon - GRID.west) / GRID.step) * CELL, y: ((GRID.north - lat) / GRID.step) * CELL })
const DOTS = LAND.flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [`M${x * CELL} ${y * CELL}h0`] : []))).join('')

/** Cities whose label sits on the left, to keep clear of a neighbour. */
const LEFT = ['Tangier', 'Montreal']

/** The world in dots, with the best city for each sector marked. */
export function WorldMap({ focus }: { focus: string | null }) {
  const sectors = useSectors()
  const signals = useSignals()
  return (
    <svg className="map" viewBox={`-6 -6 ${LAND[0].length * CELL} ${LAND.length * CELL}`} role="img" aria-label={sectors.map((s) => `${s.place}: ${signals.filter((x) => x.sectorId === s.id).length} signals`).join(', ')}>
      <path className="land" d={DOTS} />
      {sectors.map((s) => {
        if (!CITIES[s.place]) return null
        const { x, y } = at(...CITIES[s.place])
        const left = LEFT.includes(s.place)
        return (
          <g key={s.id} opacity={focus && focus !== s.id ? 0.25 : 1}>
            <circle cx={x} cy={y} r="7" className={focus === s.id ? 'site focus' : 'site'} />
            <text x={x + (left ? -13 : 13)} y={y + (s.place === 'Rotterdam' ? 0 : 7)} textAnchor={left ? 'end' : 'start'}>{s.place}<tspan className="minor" dx="6">{s.shortName}</tspan></text>
          </g>
        )
      })}
    </svg>
  )
}
