import type { Sector, Signal, Urgency } from '@/domain/types'

export const RINGS: { urgency: Urgency; name: string; inner: number; outer: number }[] = [
  { urgency: 'now', name: 'Act now', inner: 0, outer: 112 },
  { urgency: 'prepare', name: 'Prepare', inner: 112, outer: 194 },
  { urgency: 'watch', name: 'Watch', inner: 194, outer: 270 },
]
export const RADIUS = 270

export const polar = (radius: number, angle: number) => ({ x: radius * Math.cos(angle), y: radius * Math.sin(angle) })

/** Wedges run clockwise from twelve o'clock. */
export const wedge = (index: number, count: number) => {
  const size = (Math.PI * 2) / count
  const start = index * size - Math.PI / 2
  return { start, middle: start + size / 2, size }
}

/** Places each signal in the wedge of its sector and the ring of its urgency, spread so none overlap. */
export function placeSignals(signals: Signal[], sectors: Sector[]) {
  return signals.flatMap((signal, i) => {
    const sector = sectors.findIndex((s) => s.id === signal.sectorId)
    if (sector < 0) return []
    const ring = RINGS.find((r) => r.urgency === signal.urgency)!
    const cell = signals.filter((s) => s.sectorId === signal.sectorId && s.urgency === signal.urgency)
    const { start, size } = wedge(sector, sectors.length)
    const at = cell.indexOf(signal)
    const angle = start + (size * (at + 0.5)) / cell.length
    // The centre is narrow, so two signals there sit at different depths.
    const depth = ring.inner > 0 ? 0.5 : cell.length === 1 ? 0.68 : at % 2 ? 0.5 : 0.82
    return [{ signal, number: i + 1, ...polar(ring.inner + (ring.outer - ring.inner) * depth, angle) }]
  })
}
