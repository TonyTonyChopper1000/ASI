import type { Form, Point } from './forms'

export interface Trace {
  /** One closed curve, sampled. */
  curve: Point[]
  /** For each sample, the link [from, to] the line is travelling. */
  owners: [number, number][]
  /** Loop radius around each dot. */
  radii: number[]
  /** Parent of each dot, -1 for the root. */
  parents: number[]
}

const TAU = Math.PI * 2

/**
 * Wraps a tree of dots in ONE closed line that crosses itself on every link and loops around every dot.
 * That is how a sikku muggu is drawn by hand. The line passes each link exactly twice before it closes,
 * so if it closes, every dot is connected.
 */
export function trace({ points: p, links, maxTwist = 5 }: Form): Trace {
  const near: number[][] = p.map(() => [])
  const angle = (a: number, b: number) => Math.atan2(p[b][1] - p[a][1], p[b][0] - p[a][0])
  const distance = (a: number, b: number) => Math.hypot(p[b][0] - p[a][0], p[b][1] - p[a][1])
  for (const [a, b] of links) {
    near[a].push(b)
    near[b].push(a)
  }
  near.forEach((list, v) => list.sort((a, b) => angle(v, a) - angle(v, b)))
  const radii = p.map((_, v) => Math.min(...p.map((_, j) => (j === v ? Infinity : distance(v, j)))) * (near[v].length > 4 ? 0.36 : 0.4))

  const raw: Point[] = []
  const rawOwners: [number, number][] = []
  const start = near[0][0]
  let u = start
  let v = 0
  let side = 1
  const put = (x: number, y: number) => {
    raw.push([x, y])
    rawOwners.push([u, v])
  }
  do {
    /* Along the link, crossing an odd number of times. */
    const length = distance(u, v)
    const slack = Math.min(radii[u], radii[v])
    const twist = Math.min(maxTwist, Math.max(1, 2 * Math.round((length / slack - 2.6) / 6) + 1))
    const back = angle(v, u)
    const from = (radii[u] * 0.6) / length
    const to = 1 - (radii[v] * 0.6) / length
    const along = (step: number): Point => {
      const t = from + ((to - from) * step) / (twist + 1)
      return [p[u][0] + (p[v][0] - p[u][0]) * t, p[u][1] + (p[v][1] - p[u][1]) * t]
    }
    for (let j = 1; j <= twist; j++) {
      put(...along(j))
      if (j === twist) break
      const [x, y] = along(j + 0.5)
      const bulge = side * ((twist - j) % 2 ? -1 : 1) * slack * 0.62
      put(x - Math.sin(back) * bulge, y + Math.cos(back) * bulge)
    }
    /* Around the dot to its next link. */
    const list = near[v]
    const next = list[(list.indexOf(u) + side + list.length) % list.length]
    let span = side * (angle(v, next) - back)
    while (span <= 1e-6) span += TAU
    const steps = Math.max(1, Math.round(span / 0.55))
    const radius = radii[v] * (steps === 1 ? 0.95 : 1.08)
    const pad = Math.min(0.62, span * 0.3)
    for (let i = 0; i < steps; i++) {
      const a = back + side * (steps === 1 ? span / 2 : pad + ((span - 2 * pad) * i) / (steps - 1))
      put(p[v][0] + radius * Math.cos(a), p[v][1] + radius * Math.sin(a))
    }
    u = v
    v = next
    side = -side
  } while (!(v === 0 && u === start && side === 1))

  /* Smooth the control points into one closed curve. */
  const curve: Point[] = []
  const owners: [number, number][] = []
  const mid = (a: number, b: number) => (a + b) / 2
  raw.forEach((b, i) => {
    const a = raw[(i + raw.length - 1) % raw.length]
    const c = raw[(i + 1) % raw.length]
    for (let q = 0; q < 5; q++) {
      const t = q / 5
      const blend = (k: 0 | 1) => (1 - t) ** 2 * mid(a[k], b[k]) + 2 * t * (1 - t) * b[k] + t * t * mid(b[k], c[k])
      curve.push([blend(0), blend(1)])
      owners.push(rawOwners[i])
    }
  })

  const parents = p.map(() => -1)
  const queue = [0]
  for (const x of queue)
    for (const y of near[x])
      if (y !== 0 && parents[y] < 0) {
        parents[y] = x
        queue.push(y)
      }
  return { curve, owners, radii, parents }
}
