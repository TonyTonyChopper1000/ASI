import { TOWNS } from './towns'

export type Point = [x: number, y: number]
export type Link = [from: number, to: number]
export type FormKey = 'hero' | 'radar' | 'investors' | 'ceo' | 'match' | 'meeting' | 'tracker' | 'map'

/** A tree of dots in unit space. Dot 0 is the root. */
export interface Form {
  points: Point[]
  links: Link[]
  /** Half-width and half-height the drawing needs. */
  halfWidth: number
  halfHeight: number
  /** Most times the line may cross itself along one link. Odd. */
  maxTwist?: number
}

/** Every form uses the same number of dots, so one can turn into the next. */
export const DOTS = 64
export const SECTOR_SLOTS = 7
export const INVESTOR_SLOTS = 8

/** Dot numbers shared by the hero and investors forms: root, then sectors, then investors by sector. */
export const sectorDot = (sector: number) => 1 + sector
export const investorDot = (sector: number, investor: number) => 1 + SECTOR_SLOTS + sector * INVESTOR_SLOTS + investor
export function readDot(dot: number): { sector: number; investor?: number } | null {
  if (dot < 1) return null
  if (dot <= SECTOR_SLOTS) return { sector: dot - 1 }
  const i = dot - 1 - SECTOR_SLOTS
  return { sector: Math.floor(i / INVESTOR_SLOTS), investor: i % INVESTOR_SLOTS }
}

const TAU = Math.PI * 2
const polar = (r: number, a: number, x = 0): Point => [x + r * Math.cos(a), r * Math.sin(a)]
const chain = (from: number, to: number): Link[] => Array.from({ length: to - from }, (_, i) => [from + i, from + i + 1])

/** State, seven sectors, eight investors each. */
function hero(): Form {
  const points: Point[] = [[0, 0]]
  const links: Link[] = []
  const angle = (s: number) => (s / SECTOR_SLOTS) * TAU - TAU / 4
  for (let s = 0; s < SECTOR_SLOTS; s++) {
    points.push(polar(0.37, angle(s)))
    links.push([0, s + 1])
  }
  for (let s = 0; s < SECTOR_SLOTS; s++) {
    const a = angle(s)
    const b = investorDot(s, 0)
    for (const d of [-0.27, 0, 0.27]) points.push(polar(0.66, a + d))
    points.push(polar(0.92, a - 0.36), polar(0.95, a - 0.18), polar(1.06, a), polar(0.95, a + 0.18), polar(0.92, a + 0.36))
    links.push([s + 1, b], [s + 1, b + 1], [s + 1, b + 2], [b, b + 3], [b, b + 4], [b + 1, b + 5], [b + 2, b + 6], [b + 2, b + 7])
  }
  return { points, links, halfWidth: 1.15, halfHeight: 1.2 }
}

/** A spiral: the most urgent signals sit closest to the centre. */
function radar(): Form {
  const points = Array.from({ length: DOTS }, (_, i) => {
    const t = Math.sqrt(4 * Math.PI * i)
    return polar((t * 0.225) / TAU, t)
  })
  return { points, links: chain(0, DOTS - 1), halfWidth: 1.06, halfHeight: 1.06 }
}

/** A toran: seven strings hung across a doorway. */
function investors(): Form {
  const points: Point[] = [[0, -0.98]]
  const links: Link[] = [[0, 4]]
  for (let s = 0; s < SECTOR_SLOTS; s++) {
    points.push([(s - 3) * 0.32, -0.92 + 0.22 * (1 - ((s - 3) / 3) ** 2)])
    if (s) links.push([s, s + 1])
  }
  for (let s = 0; s < SECTOR_SLOTS; s++) {
    const [x, y] = points[sectorDot(s)]
    for (let k = 0; k < INVESTOR_SLOTS; k++) {
      points.push([x, y + (k + 1) * 0.195])
      links.push([k ? investorDot(s, k - 1) : sectorDot(s), investorDot(s, k)])
    }
  }
  return { points, links, halfWidth: 1.06, halfHeight: 1.08 }
}

/** 8 × 8 dots walked by a Hilbert curve, turned on its corner. */
function ceo(): Form {
  const points = Array.from({ length: DOTS }, (_, d): Point => {
    let x = 0
    let y = 0
    let t = d
    for (let s = 1; s < 8; s *= 2) {
      const rx = 1 & (t / 2)
      const ry = 1 & (t ^ rx)
      if (!ry) {
        if (rx) {
          x = s - 1 - x
          y = s - 1 - y
        }
        ;[x, y] = [y, x]
      }
      x += s * rx
      y += s * ry
      t >>= 2
    }
    return [(x - y) / 7, (x + y - 7) / 7]
  })
  return { points, links: chain(0, DOTS - 1), halfWidth: 1.1, halfHeight: 1.1 }
}

/** Two hands and the rope between them. Dots 0 to 7 are the rope. */
function match(): Form {
  const points = Array.from({ length: 8 }, (_, i): Point => [(i - 3.5) * 0.125, 0])
  const links = chain(0, 7)
  for (const [root, cx, facing] of [[0, -0.4375, Math.PI], [7, 0.4375, 0]]) {
    for (let b = 0; b < 7; b++) {
      const a = facing + (b - 3) * 0.47
      const branch = points.length
      points.push(polar(0.31, a, cx))
      links.push([root, branch])
      for (const d of [-0.16, 0, 0.16]) {
        links.push([branch, points.length])
        points.push(polar(d ? 0.56 : 0.62, a + d, cx))
      }
    }
  }
  return { points, links, halfWidth: 1.08, halfHeight: 0.72, maxTwist: 1 }
}

/** Dots 0 to 29 are the minutes of one meeting, clockwise from the top. */
function meeting(): Form {
  const points: Point[] = []
  const links: Link[] = []
  let previous = -1
  for (const [count, radius] of [[30, 1], [18, 0.75], [11, 0.5], [5, 0.24]]) {
    const from = points.length
    for (let i = 0; i < count; i++) points.push(polar(radius, (i / count) * TAU - TAU / 4))
    links.push(...chain(from, from + count - 1))
    if (previous >= 0) links.push([previous, from])
    previous = from
  }
  return { points, links, halfWidth: 1.1, halfHeight: 1.1 }
}

/** A tower of eight tiers, filled from the base up. */
export const TOWER_TIERS = [14, 13, 11, 9, 7, 5, 3, 2]
function tracker(): Form {
  const points: Point[] = []
  const links: Link[] = []
  let previous = -1
  TOWER_TIERS.forEach((count, tier) => {
    const from = points.length
    for (let i = 0; i < count; i++) points.push([(i - (count - 1) / 2) * 0.15, 0.82 - tier * 0.235])
    links.push(...chain(from, from + count - 1))
    const middle = from + (count >> 1)
    if (previous >= 0) links.push([previous, middle])
    previous = middle
  })
  return { points, links, halfWidth: 1.08, halfHeight: 1 }
}

/** The state itself: real towns joined by their shortest links. */
function map(): Form {
  const points = TOWNS.map(([, lon, lat]): Point => [((lon - 80.77) * 0.958) / 3.75, (15.93 - lat) / 3.75])
  const links: Link[] = []
  /* Ease crowded towns apart so each keeps its own loop, as a metro map does. */
  const gap = 0.145
  for (let round = 0; round < 60; round++)
    for (let i = 0; i < DOTS; i++)
      for (let j = 0; j < i; j++) {
        const x = points[i][0] - points[j][0]
        const y = points[i][1] - points[j][1]
        const d = Math.hypot(x, y)
        if (d >= gap) continue
        const push = (gap - d) / d / 4
        points[i][0] += x * push
        points[i][1] += y * push
        points[j][0] -= x * push
        points[j][1] -= y * push
      }
  const joined = new Set([0])
  while (joined.size < DOTS) {
    let best = { d: Infinity, from: 0, to: 0 }
    for (const from of joined)
      for (let to = 0; to < DOTS; to++) {
        if (joined.has(to)) continue
        const d = Math.hypot(points[from][0] - points[to][0], points[from][1] - points[to][1])
        if (d < best.d) best = { d, from, to }
      }
    joined.add(best.to)
    links.push([best.from, best.to])
  }
  return { points, links, halfWidth: 1.12, halfHeight: 1 }
}

export const FORMS: Record<FormKey, () => Form> = { hero, radar, investors, ceo, match, meeting, tracker, map }
