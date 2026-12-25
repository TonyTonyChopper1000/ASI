import { useSectors, useSignals } from '@/data'
import { TOWNS } from '@/domain/towns'

const X = 92
const Y = 96
const at = (lon: number, lat: number) => ({ x: (lon - 76.6) * X * 0.958, y: (19.4 - lat) * Y })

/** Label offsets for places that would otherwise sit on each other. */
const NUDGE: Record<string, [dx: number, dy: number, anchor: 'start' | 'end']> = {
  Visakhapatnam: [24, -4, 'start'],
  Nakkapalli: [-24, 4, 'end'],
  Pudimadaka: [22, 38, 'start'],
  Chittoor: [-24, 16, 'end'],
  Lepakshi: [24, 6, 'start'],
}

/** The state as its towns, with the best site for each sector marked. */
export function StateMap({ focus }: { focus: string | null }) {
  const sectors = useSectors()
  const signals = useSignals()
  return (
    <svg className="map" viewBox="-10 0 850 725" role="img" aria-label={sectors.map((s) => `${s.place}: ${signals.filter((x) => x.sectorId === s.id).length} signals`).join(', ')}>
      {TOWNS.map(([name, lon, lat]) => <circle key={name} cx={at(lon, lat).x} cy={at(lon, lat).y} r="7" className="town" />)}
      {sectors.map((s) => {
        const town = TOWNS.find(([name]) => name === s.place)
        if (!town) return null
        const { x, y } = at(town[1], town[2])
        const [dx, dy, anchor] = NUDGE[s.place] ?? [24, 8, 'start']
        return (
          <g key={s.id} opacity={focus && focus !== s.id ? 0.25 : 1}>
            <circle cx={x} cy={y} r="16" className={focus === s.id ? 'site focus' : 'site'} />
            <text x={x + dx} y={y + dy} textAnchor={anchor}>{s.place}</text>
            <text x={x + dx} y={y + dy + 25} textAnchor={anchor} className="minor">{s.shortName}</text>
          </g>
        )
      })}
    </svg>
  )
}
