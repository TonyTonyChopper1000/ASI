import type { KnowledgeGraph, NodeKind } from '@/domain/types'
import { arrange, sizeOf, type Point } from './arrange'
import { KINDS } from './kinds'

export interface Look {
  /** Chosen points: one to look around, or two with the way between them. */
  chosen: string[]
  /** Links to light up, as places in `graph.links`. */
  lit: Set<number>
  hidden: Set<NodeKind>
}

interface Dot extends Point {
  id: string
  name: string
  kind: NodeKind
  size: number
  from: Point
  to: Point
  shown: number
  /** On screen, worked out for every frame. */
  sx: number
  sy: number
  scale: number
  depth: number
}

const FONT = '"Inter Tight Variable",Helvetica,Arial,sans-serif'
const LENS = 900
const ICONS = Object.fromEntries(Object.entries(KINDS).map(([kind, k]) => [kind, new Path2D(k.icon)])) as Record<NodeKind, Path2D>
const ease = (t: number) => 1 - (1 - t) ** 3

/** Draws the graph in 3D and keeps it moving. Knows nothing of React. */
export function startGraph(canvas: HTMLCanvasElement, onPick: (id: string | null) => void) {
  const ctx = canvas.getContext('2d')!
  const still = matchMedia('(prefers-reduced-motion:reduce)')
  let graph: KnowledgeGraph = { nodes: [], links: [] }
  let dots: Dot[] = []
  let byId = new Map<string, Dot>()
  let look: Look = { chosen: [], lit: new Set(), hidden: new Set() }
  let near = new Set<string>()
  let moved = 1
  let reach = 300
  const eye = { yaw: 0.5, tilt: -0.22, away: 1500, x: 0, y: 0, z: 0 }
  const goal = { ...eye }
  let turned = 0
  let hover: Dot | null = null
  let width = 0
  let height = 0
  let frame = 0
  let last = 0

  const visible = (d: Dot) => !look.hidden.has(d.kind)
  /** The part of the canvas nothing covers: the header lies over its top, the legend and the list over its sides. */
  const room = () => (width > 900 ? { left: 150, right: 425, top: -canvas.offsetTop } : { left: 0, right: 0, top: 0 })
  const farEnough = (r: number) => {
    const { left, right, top } = room()
    return Math.max(240, (r * LENS) / (Math.min((height - top) * 1.16, width - left - right) * 0.5))
  }

  function fit() {
    const seen = dots.filter((d) => look.chosen.length && look.lit.size ? near.has(d.id) : visible(d))
    if (!seen.length) return
    const middle = { x: 0, y: 0, z: 0 }
    if (look.chosen.length === 1) Object.assign(middle, byId.get(look.chosen[0])?.to)
    else if (look.chosen.length) for (const k of ['x', 'y', 'z'] as const) middle[k] = seen.reduce((s, d) => s + d.to[k], 0) / seen.length
    const distances = seen.map((d) => Math.hypot(d.to.x - middle.x, d.to.y - middle.y, d.to.z - middle.z)).sort((a, b) => a - b)
    // A few far-off points should not make everything else small.
    const r = look.chosen.length ? distances.at(-1)! + 34 : distances[Math.floor(distances.length * (dots.length > 90 ? 0.86 : 0.97))] * (dots.length > 90 ? 1 : 1.12)
    if (!look.chosen.length) reach = r
    Object.assign(goal, middle, { away: farEnough(r) })
  }

  function setGraph(next: KnowledgeGraph) {
    const places = arrange(next)
    const count = new Map<string, number>()
    for (const l of next.links) for (const id of [l.from, l.to]) count.set(id, (count.get(id) ?? 0) + 1)
    const before = byId
    dots = next.nodes.map((n) => {
      const to = places.get(n.id)!
      const old = before.get(n.id)
      const from = old ? { x: old.x, y: old.y, z: old.z } : { x: to.x * 0.1, y: to.y * 0.1, z: to.z * 0.1 }
      return { ...from, id: n.id, name: n.name, kind: n.kind, size: sizeOf(count.get(n.id) ?? 0), from, to, shown: old?.shown ?? 0, sx: 0, sy: 0, scale: 0, depth: 0 }
    })
    byId = new Map(dots.map((d) => [d.id, d]))
    graph = next
    moved = still.matches ? 1 : 0
    hover = null
  }

  function setLook(next: Look) {
    look = next
    near = new Set([...look.chosen, ...[...look.lit].flatMap((i) => [graph.links[i].from, graph.links[i].to])])
    fit()
  }

  function draw(now: number) {
    frame = requestAnimationFrame(draw)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!width || document.hidden) return
    moved = Math.min(1, moved + dt / 1.5)
    const k = ease(moved)
    if (!still.matches && !drag && !hover) goal.yaw += dt * (look.chosen.length ? 0.035 : 0.075)
    const follow = still.matches ? 1 : 1 - Math.exp(-dt * 4.2)
    for (const key of ['yaw', 'tilt', 'away', 'x', 'y', 'z'] as const) eye[key] += (goal[key] - eye[key]) * follow
    turned += dt

    const [sinY, cosY, sinT, cosT] = [Math.sin(eye.yaw), Math.cos(eye.yaw), Math.sin(eye.tilt), Math.cos(eye.tilt)]
    const { left, right, top } = room()
    const cx = (left + width - right) / 2
    const cy = (top + height) / 2
    for (const d of dots) {
      for (const a of ['x', 'y', 'z'] as const) d[a] = d.from[a] + (d.to[a] - d.from[a]) * k
      const [x, y, z] = [d.x - eye.x, d.y - eye.y, d.z - eye.z]
      const rx = x * cosY - z * sinY
      const rz = x * sinY + z * cosY
      const ry = y * cosT - rz * sinT
      d.depth = y * sinT + rz * cosT + eye.away
      d.scale = d.depth > 40 ? LENS / d.depth : 0
      d.sx = cx + rx * d.scale
      d.sy = cy + ry * d.scale
      const wanted = !visible(d) ? 0 : near.size && !near.has(d.id) ? 0.2 : 1
      d.shown += (wanted - d.shown) * (still.matches ? 1 : 1 - Math.exp(-dt * 7))
    }
    const fade = (d: Dot) => d.shown * Math.max(0.28, Math.min(1, 1.25 - (d.depth - eye.away) / (reach * 1.9)))

    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    ctx.clearRect(0, 0, width, height)

    const taken: [number, number, number, number][] = []
    const free = (x: number, y: number, w: number, h: number) => {
      if (taken.some((t) => x < t[0] + t[2] && x + w > t[0] && y < t[1] + t[3] && y + h > t[1])) return false
      taken.push([x, y, w, h])
      return true
    }

    graph.links.forEach((l, i) => {
      const [a, b] = [byId.get(l.from)!, byId.get(l.to)!]
      if (!a.scale || !b.scale) return
      const lit = look.lit.has(i)
      const alpha = Math.min(fade(a), fade(b))
      if (alpha < 0.02) return
      ctx.globalAlpha = lit ? 1 : alpha * (near.size ? 0.4 : 0.8)
      ctx.strokeStyle = lit ? '#8aa2ff' : '#626d9c'
      ctx.lineWidth = lit ? 2 : 1
      ctx.beginPath()
      ctx.moveTo(a.sx, a.sy)
      ctx.lineTo(b.sx, b.sy)
      ctx.stroke()
      // A light travels from who acts to what it acts on.
      if (still.matches || (near.size && !lit)) return
      const t = (turned * (lit ? 0.42 : 0.16) + ((i * 0.618) % 1)) % 1
      ctx.globalAlpha = lit ? 1 : alpha
      ctx.fillStyle = lit ? '#fff' : '#c3cdff'
      ctx.beginPath()
      ctx.arc(a.sx + (b.sx - a.sx) * t, a.sy + (b.sy - a.sy) * t, lit ? 2.8 : 1.4, 0, 7)
      ctx.fill()
    })

    const back = dots.filter((d) => d.scale && d.shown > 0.02).sort((a, b) => b.depth - a.depth)
    for (const d of back) {
      const r = radius(d)
      const alpha = fade(d)
      const { color } = KINDS[d.kind]
      const main = look.chosen.includes(d.id)
      if (main || d === hover) {
        const glow = ctx.createRadialGradient(d.sx, d.sy, r, d.sx, d.sy, r * 3.2)
        glow.addColorStop(0, `${color}88`)
        glow.addColorStop(1, `${color}00`)
        ctx.globalAlpha = 1
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(d.sx, d.sy, r * 3.2, 0, 7)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.fillStyle = '#05060b'
      ctx.beginPath()
      ctx.arc(d.sx, d.sy, r, 0, 7)
      ctx.fill()
      ctx.globalAlpha = alpha
      ctx.fillStyle = `${color}${main ? '66' : '26'}`
      ctx.fill()
      ctx.strokeStyle = color
      ctx.lineWidth = Math.max(1.2, r * 0.13)
      ctx.stroke()
      if (r > 8.5) {
        const s = (r * 1.12) / 24
        ctx.save()
        ctx.translate(d.sx - 12 * s, d.sy - 12 * s)
        ctx.scale(s, s)
        ctx.lineWidth = 1.7
        ctx.lineCap = ctx.lineJoin = 'round'
        ctx.strokeStyle = main ? '#fff' : color
        ctx.stroke(ICONS[d.kind])
        ctx.restore()
      }
    }

    // Names, most important first. One that would cover another waits until the view turns.
    // Crowded views name only the larger points until you come closer.
    const labelFrom = dots.length > 90 ? 8.4 : 5.6
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.lineJoin = 'round'
    const rank = (d: Dot) => (d === hover ? 1e6 : 0) + (look.chosen.includes(d.id) ? 1e5 : 0) + (near.has(d.id) ? 1e4 : 0) + d.size * d.scale * 10
    const write = (text: string, x: number, y: number, px: number, weight: number, colour: string, alpha: number, must = false) => {
      ctx.font = `${weight} ${px}px ${FONT}`
      const w = ctx.measureText(text).width
      if (!free(x - w / 2 - 4, y - 2, w + 8, px + 5) && !must) return
      ctx.globalAlpha = alpha
      ctx.strokeStyle = '#030303'
      ctx.lineWidth = 4
      ctx.strokeText(text, x, y)
      ctx.fillStyle = colour
      ctx.fillText(text, x, y)
    }
    for (const d of [...back].sort((a, b) => rank(b) - rank(a))) {
      const important = d === hover || near.has(d.id)
      if (near.size ? !important : d.kind !== 'sector' && d.size * d.scale < labelFrom) continue
      const px = Math.round(Math.max(13, Math.min(important ? 18 : 17, d.size * d.scale * 0.95)))
      write(d.name, d.sx, d.sy + radius(d) + 5, px, important || d.kind === 'sector' ? 650 : 550, '#f3f5ff', Math.max(0.75, fade(d)), d === hover || look.chosen.includes(d.id))
    }
    if (look.lit.size <= 26)
      for (const i of look.lit) {
        const [a, b] = [byId.get(graph.links[i].from)!, byId.get(graph.links[i].to)!]
        if (a.scale && b.scale) write(graph.links[i].says, (a.sx + b.sx) / 2, (a.sy + b.sy) / 2 - 7, 13, 500, '#b9c6ff', 1)
      }
    ctx.globalAlpha = 1
  }

  const radius = (d: Dot) => Math.max(3, Math.min(34, d.size * d.scale))

  function at(e: PointerEvent): Dot | null {
    const box = canvas.getBoundingClientRect()
    const [x, y] = [e.clientX - box.left, e.clientY - box.top]
    let best: Dot | null = null
    let closest = 1
    for (const d of dots) {
      if (!d.scale || !visible(d)) continue
      const off = Math.hypot(d.sx - x, d.sy - y) / Math.max(e.pointerType === 'mouse' ? 13 : 22, radius(d) + 4)
      if (off < closest) [best, closest] = [d, off]
    }
    return best
  }

  let drag: { x: number; y: number; far: boolean } | null = null
  const fingers = new Map<number, [number, number]>()
  const spread = () => {
    const [a, b] = [...fingers.values()]
    return Math.hypot(a[0] - b[0], a[1] - b[1])
  }
  const zoom = (by: number) => (goal.away = Math.max(170, Math.min(farEnough(reach) * 2.2, goal.away * by)))
  const stop = new AbortController()
  const on = <K extends keyof HTMLElementEventMap>(type: K, f: (e: HTMLElementEventMap[K]) => void, passive = true) => canvas.addEventListener(type, f, { signal: stop.signal, passive })
  on('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, [e.clientX, e.clientY])
    drag = { x: e.clientX, y: e.clientY, far: fingers.size > 1 }
  })
  on('pointermove', (e) => {
    if (!drag) {
      hover = at(e)
      canvas.style.cursor = hover ? 'pointer' : 'grab'
      return
    }
    if (fingers.size === 2) {
      const before = spread()
      fingers.set(e.pointerId, [e.clientX, e.clientY])
      zoom(before / Math.max(1, spread()))
      return
    }
    const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y]
    if (!drag.far && Math.hypot(dx, dy) < 5) return
    hover = null
    goal.yaw -= dx * 0.006
    goal.tilt = Math.max(-1.3, Math.min(1.3, goal.tilt - dy * 0.005))
    drag = { x: e.clientX, y: e.clientY, far: true }
    fingers.set(e.pointerId, [e.clientX, e.clientY])
  })
  on('pointerup', (e) => {
    if (drag && !drag.far) onPick(at(e)?.id ?? null)
    fingers.delete(e.pointerId)
    drag = null
  })
  on('pointercancel', (e) => {
    fingers.delete(e.pointerId)
    drag = null
  })
  on('pointerleave', () => (hover = null))
  on('wheel', (e) => {
    e.preventDefault()
    zoom(Math.exp(e.deltaY * 0.0012))
  }, false)
  on('keydown', (e) => {
    const turn = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key]
    if (turn) {
      goal.yaw += turn[0]
      goal.tilt = Math.max(-1.3, Math.min(1.3, goal.tilt + turn[1]))
    } else if (e.key === '+' || e.key === '=') zoom(0.8)
    else if (e.key === '-') zoom(1.25)
    else if (e.key === 'Escape') onPick(null)
    else return
    e.preventDefault()
  }, false)

  const watch = new ResizeObserver(() => {
    const first = !width
    width = canvas.clientWidth
    height = canvas.clientHeight
    const sharp = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(width * sharp)
    canvas.height = Math.round(height * sharp)
    fit()
    if (first) Object.assign(eye, goal, { away: goal.away * (still.matches ? 1 : 1.5) })
  })
  watch.observe(canvas)
  frame = requestAnimationFrame(draw)

  return {
    setGraph,
    setLook,
    zoom,
    recentre: () => {
      Object.assign(goal, { tilt: -0.22 })
      fit()
    },
    stop: () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      stop.abort()
    },
  }
}
