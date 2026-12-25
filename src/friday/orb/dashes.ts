/** Numbers per dash: orbit (4), stroke (4), trait (4). See CORE_VERTEX. */
export const FLOATS = 12

const TAU = Math.PI * 2
const ALONG = 0
const OUTWARD = 1
const LEVEL = 2

/** The same core every time, so it never changes between visits. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Lays out the core: broken rings, sweeping arcs, a ladder of ticks, drifting scan lines and a hot centre. */
export function buildDashes(): Float32Array {
  const next = random(7)
  const between = (a: number, b: number) => a + (b - a) * next()
  const bell = () => (next() + next() + next() - 1.5) / 1.5
  const out: number[] = []
  const add = (radius: number, angle: number, speed: number, length: number, width: number, way: number, bright: number, heat: number, axis = 0, tilt = 0, depth = 0) =>
    out.push(radius, angle, depth, speed, length, width, way, bright, axis, tilt, next(), heat)
  const clumps = (a: number) => 0.5 + 0.5 * Math.sin(a * 3 + 1) * Math.sin(a * 7 + 2)

  // Outer ring, dense in places and torn in others.
  for (let i = 0; i < 2300; i++) {
    const a = between(0, TAU)
    if (next() > 0.25 + clumps(a) * 0.75) continue
    add(0.77 + bell() * 0.045, a, 0.11, between(0.006, 0.05), between(0.7, 1.5), next() < 0.8 ? ALONG : OUTWARD, between(0.25, 1), between(0.1, 0.75), 0.6, 0.22, bell() * 0.05)
  }
  // Fine contours that wander like hand-drawn lines.
  for (const [radius, speed, axis] of [[0.86, -0.07, 0.6], [0.7, 0.15, 2], [0.5, -0.24, 1.1]]) {
    for (let i = 0; i < 300; i++) {
      const a = (i / 300) * TAU
      if (Math.sin(a * 2 + radius * 20) > 0.72) continue
      add(radius + 0.012 * Math.sin(a * 9) + 0.007 * Math.sin(a * 23), a, speed, (TAU * radius) / 330, 0.8, ALONG, 0.55, 0.35, axis, 0.25)
    }
  }
  // Ladder of ticks on one side, with its outer rail.
  for (let i = 0; i < 46; i++) {
    const a = 3.35 + i * 0.034
    add(0.875, a, 0.11, 0.1, 0.75, OUTWARD, between(0.3, 0.8), 0.3, 0.6, 0.22)
    for (let k = 0; k < 3; k++) add(0.93, a + k * 0.011, 0.11, 0.008, 1.1, ALONG, between(0.5, 1), 0.5, 0.6, 0.22)
  }
  // Middle shells, each on its own tilt.
  for (let i = 0; i < 1500; i++) {
    const shell = i % 3
    add([0.46, 0.38, 0.58][shell] + bell() * 0.035, between(0, TAU), [0.34, -0.45, 0.22][shell], between(0.008, 0.06), between(0.6, 1.2), ALONG, between(0.15, 0.7), between(0, 0.5), [0.4, 2.2, 1.2][shell], [0.75, 1, 0.5][shell], bell() * 0.04)
  }
  // Sweeping arcs that trail off.
  for (const [start, from, to, speed, axis] of [[1.6, 0.27, 0.6, 0.5, 0.3], [4.2, 0.2, 0.5, 0.62, 1.8], [0.2, 0.3, 0.66, 0.38, 2.6]]) {
    for (let i = 0; i < 330; i++) {
      const f = i / 330
      add(from + (to - from) * f * f + bell() * 0.014 * (1 - f), start + f * 3.1, speed, 0.045, 1.2, ALONG, 0.85 * (1 - f) + 0.1, 0.6 * (1 - f), axis, 0.4)
    }
  }
  // Scan lines and debris.
  for (let i = 0; i < 1100; i++) add(Math.sqrt(next()) * 0.72, between(0, TAU), between(-0.08, 0.08), between(0.006, 0.075), 0.65, LEVEL, between(0.08, 0.5), between(0, 0.5))
  // Rays above the ring.
  for (let i = 0; i < 90; i++) add(between(0.78, 0.96), 1.5 + bell() * 0.35, 0.11, between(0.02, 0.09), 0.8, OUTWARD, between(0.15, 0.6), 0.3, 0.6, 0.22)
  // Centre, wound tight like a filament.
  for (let i = 0; i < 1000; i++) add(0.035 + Math.abs(bell()) * 0.13, between(0, TAU), between(0.9, 2.2), between(0.012, 0.06), between(0.8, 1.6), ALONG, between(0.35, 1), between(0.6, 1), between(0, TAU), between(0, 1.4))
  return new Float32Array(out)
}
