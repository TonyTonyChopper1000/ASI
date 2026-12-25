import { FORMS, type Form, type FormKey, type Point } from './forms'
import { trace, type Trace } from './trace'

export type Ink = 'red' | 'white' | 'gold'

export interface Label {
  dot: number
  text: string
  at: 'above' | 'below' | 'left' | 'right'
}

/** What a module wants said on top of its form. */
export interface Scene {
  /** Dots filled in the accent colour. */
  lit?: Iterable<number>
  /** Dots whose stretch of line is highlighted. */
  focus?: Iterable<number>
  labels?: Label[]
  /** Text shown when a dot is pointed at. */
  tip?: (dot: number) => string | undefined
  /** Highlight the whole way back to the root when a dot is pointed at. */
  followToRoot?: boolean
  onPick?: (dot: number) => void
}

interface Band {
  key: FormKey
  ink: Ink
  element: HTMLElement
  stage: HTMLElement
}

interface Geometry {
  band: Band
  form: Form & Trace
  scale: number
  width: number
  height: number
  line: Path2D
  dust: Path2D
  points: Point[]
  lengths: number[]
  total: number
}

const TAU = Math.PI * 2
const FONT = '"Anek Telugu Variable", sans-serif'
const INKS: Record<Ink, { ground: string; line: string; lit: string }> = {
  red: { ground: '#a8101d', line: '#ffffff', lit: '#ffc400' },
  white: { ground: '#ffffff', line: '#c01324', lit: '#3a0509' },
  gold: { ground: '#ffc400', line: '#8c0c18', lit: '#ffffff' },
}
/** Pointing at these uses the page, not the drawing. */
const CONTROLS = '.panel, .chips, header, a, button, input'

/**
 * Draws one fixed canvas over the whole page. The chapter in view decides the form, its stage decides
 * the place, and each colour band is clipped separately so the ink changes exactly at the edge.
 * Knows nothing about React or about investment data.
 */
export class MugguEngine {
  private canvas?: HTMLCanvasElement
  private g!: CanvasRenderingContext2D
  private readonly bands = new Set<Band>()
  private readonly scenes = new Map<FormKey, Scene>()
  private readonly forms = new Map<FormKey, Form & Trace>()
  private active?: Band
  private geometry?: Geometry
  private positions?: Point[]
  private origin?: Point
  private startedAt = 0
  private hover = -1
  private dirty = true
  private still = false
  private width = 0
  private height = 0
  private ratio = 1
  private request = 0

  /** Starts drawing. Returns the function that stops it. */
  attach(canvas: HTMLCanvasElement): () => void {
    this.canvas = canvas
    this.g = canvas.getContext('2d')!
    const stop = new AbortController()
    const { signal } = stop
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const setMotion = () => {
      this.still = motion.matches
      this.dirty = true
    }
    setMotion()
    motion.addEventListener('change', setMotion, { signal })
    addEventListener('resize', this.resize, { signal })
    addEventListener('pointermove', (e) => this.point(e), { signal })
    addEventListener('click', (e) => this.pick(e), { signal })
    document.fonts.ready.then(() => (this.dirty = true))
    this.resize()
    this.request = requestAnimationFrame(this.frame)
    return () => {
      stop.abort()
      cancelAnimationFrame(this.request)
    }
  }

  addBand(band: Band): () => void {
    this.bands.add(band)
    return () => {
      this.bands.delete(band)
      if (this.active === band) this.active = undefined
    }
  }

  setScene(key: FormKey, scene: Scene): () => void {
    this.scenes.set(key, { ...scene, lit: new Set(scene.lit), focus: new Set(scene.focus) })
    this.dirty = true
    return () => {
      this.scenes.delete(key)
    }
  }

  private resize = () => {
    this.width = document.documentElement.clientWidth
    this.height = innerHeight
    this.ratio = Math.min(devicePixelRatio || 1, 2)
    this.canvas!.width = this.width * this.ratio
    this.canvas!.height = this.height * this.ratio
    this.geometry = undefined
    this.dirty = true
  }

  private point(e: PointerEvent) {
    const dot = this.dotAt(e)
    if (dot === this.hover) return
    this.hover = dot
    this.dirty = true
    document.documentElement.style.cursor = dot >= 0 ? 'pointer' : ''
  }

  private pick(e: MouseEvent) {
    const dot = this.dotAt(e)
    if (dot < 0 || !this.active) return
    this.hover = dot
    this.dirty = true
    this.scenes.get(this.active.key)?.onPick?.(dot)
  }

  private dotAt(e: MouseEvent): number {
    if (!this.positions || !this.origin || (e.target instanceof Element && e.target.closest(CONTROLS))) return -1
    const [ox, oy] = this.origin
    let found = -1
    let reach = 26
    this.positions.forEach(([x, y], i) => {
      const d = Math.hypot(x + ox - e.clientX, y + oy - e.clientY)
      if (d < reach) {
        reach = d
        found = i
      }
    })
    return found
  }

  private formFor(key: FormKey) {
    let form = this.forms.get(key)
    if (!form) {
      const shape = FORMS[key]()
      form = { ...shape, ...trace(shape) }
      this.forms.set(key, form)
    }
    return form
  }

  private build(band: Band, box: DOMRect): Geometry {
    const form = this.formFor(band.key)
    const scale = Math.min(box.width / 2 / form.halfWidth, box.height / 2 / form.halfHeight)
    const points = form.curve.map(([x, y]): Point => [x * scale, y * scale])
    const line = new Path2D()
    const dust = new Path2D()
    const lengths = [0]
    let seed = 7
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    points.forEach(([x, y], i) => {
      if (i) {
        line.lineTo(x, y)
        lengths.push(lengths[i - 1] + Math.hypot(x - points[i - 1][0], y - points[i - 1][1]))
      } else line.moveTo(x, y)
      /* loose rice flour beside the line */
      if (i % 2 === 0) {
        const size = 0.5 + random() * 0.9
        dust.rect(x + (random() + random() - 1) * 8, y + (random() + random() - 1) * 8, size, size)
      }
    })
    line.closePath()
    return { band, form, scale, width: box.width, height: box.height, line, dust, points, lengths, total: lengths[lengths.length - 1] }
  }

  private frame = (now: number) => {
    this.request = requestAnimationFrame(this.frame)
    const bands = [...this.bands].map((band) => ({ band, rect: band.element.getBoundingClientRect() }))
    const line = this.height * 0.6
    const band = bands.find(({ rect }) => rect.top <= line && rect.bottom > line)?.band ?? this.active ?? bands[0]?.band
    if (!band) return

    const box = band.stage.getBoundingClientRect()
    const origin: Point = [box.left + box.width / 2, box.top + box.height / 2]
    const swapped = band !== this.active
    let geometry = this.geometry
    if (swapped || !geometry || Math.abs(geometry.width - box.width) > 1 || Math.abs(geometry.height - box.height) > 1) {
      geometry = this.geometry = this.build(band, box)
      this.hover = -1
      if (this.positions && this.origin && swapped && !this.still) {
        const [ox, oy] = this.origin
        this.positions = this.positions.map(([x, y]) => [x + ox - origin[0], y + oy - origin[1]])
      } else {
        const { scale } = geometry
        this.positions = geometry.form.points.map(([x, y]) => [x * scale, y * scale])
      }
      if (swapped) {
        this.startedAt = now
        this.active = band
      }
      this.dirty = true
    }
    const moved = origin[0] !== this.origin?.[0] || origin[1] !== this.origin[1]
    this.origin = origin
    const inView = box.bottom > -80 && box.top < this.height + 80
    if (!moved && !this.dirty && (!inView || this.still)) return
    this.dirty = false

    const { g, ratio } = this
    const { form, scale } = geometry
    this.positions!.forEach((q, i) => {
      const speed = this.still ? 1 : 0.1 + (i % 9) * 0.008
      q[0] += (form.points[i][0] * scale - q[0]) * speed
      q[1] += (form.points[i][1] * scale - q[1]) * speed
    })
    const elapsed = this.still ? 1 : Math.min(1, Math.max(0, (now - this.startedAt - 150) / 1700))
    const progress = 1 - (1 - elapsed) ** 2
    g.setTransform(ratio, 0, 0, ratio, 0, 0)
    g.clearRect(0, 0, this.width, this.height)
    if (!inView) return
    for (const { band: each, rect } of bands) {
      if (rect.bottom <= 0 || rect.top >= this.height) continue
      g.save()
      g.beginPath()
      g.rect(0, rect.top, this.width, rect.height)
      g.clip()
      g.translate(...origin)
      this.draw(geometry, INKS[each.ink], progress, now)
      g.restore()
    }
  }

  private draw(geometry: Geometry, ink: (typeof INKS)[Ink], progress: number, now: number) {
    const { g } = this
    const { form, scale, band, total } = geometry
    const scene = this.scenes.get(band.key) ?? {}
    const small = geometry.width < 480
    const weight = small ? 1.9 : 3.2

    g.lineJoin = g.lineCap = 'round'
    g.strokeStyle = ink.line
    g.lineWidth = weight
    if (progress < 1) g.setLineDash([total * progress, total * 2])
    g.stroke(geometry.line)
    g.setLineDash([])
    g.globalAlpha = 0.5 * progress
    g.fillStyle = ink.line
    g.fill(geometry.dust)
    g.globalAlpha = 1

    const path = this.highlighted(scene, form.parents)
    if (path.size && progress > 0.6) this.drawHighlight(geometry, path, ink.lit, weight * 1.9)

    const lit = scene.lit as Set<number> | undefined
    this.positions!.forEach(([x, y], i) => {
      const root = band.key === 'hero' && i === 0
      const radius = Math.max(small ? 1.8 : 2.6, Math.min(form.radii[i] * scale * 0.34, root ? 26 : 9))
      const hot = lit?.has(i) || path.has(i)
      g.beginPath()
      g.arc(x, y, hot ? radius * 1.35 : radius, 0, TAU)
      g.fillStyle = hot ? ink.lit : ink.line
      g.fill()
    })

    if (!this.still && progress === 1) this.drawBeads(geometry, ink.lit, small ? 3 : 4.5, now)
    if (progress > 0.5) {
      g.globalAlpha = Math.min(1, (progress - 0.5) * 3)
      this.drawLabels(geometry, scene, ink, small ? 13 : 16)
      g.globalAlpha = 1
    }
  }

  private highlighted(scene: Scene, parents: number[]): Set<number> {
    if (this.hover < 0) return (scene.focus as Set<number> | undefined) ?? new Set()
    const path = new Set([this.hover])
    if (scene.followToRoot) for (let v = this.hover; v >= 0; v = parents[v]) path.add(v)
    return path
  }

  private drawHighlight({ form, points }: Geometry, path: Set<number>, colour: string, weight: number) {
    const { g } = this
    g.strokeStyle = colour
    g.lineWidth = weight
    g.beginPath()
    let drawing = false
    points.forEach(([x, y], i) => {
      const [u, v] = form.owners[i]
      const on = path.has(v) && (path.size === 1 || path.has(u))
      if (on && drawing) g.lineTo(x, y)
      else if (on) g.moveTo(x, y)
      drawing = on
    })
    g.stroke()
  }

  /** Three beads run the line: the engine at work. */
  private drawBeads({ points, lengths, total }: Geometry, colour: string, radius: number, now: number) {
    const { g } = this
    g.fillStyle = colour
    for (let bead = 0; bead < 3; bead++) {
      const target = ((now / 1000) * 70 + (total * bead) / 3) % total
      let low = 0
      let high = lengths.length - 1
      while (low < high) {
        const middle = (low + high) >> 1
        if (lengths[middle] < target) low = middle + 1
        else high = middle
      }
      g.beginPath()
      g.arc(...points[low], radius, 0, TAU)
      g.fill()
    }
  }

  private drawLabels({ form, scale }: Geometry, scene: Scene, ink: (typeof INKS)[Ink], size: number) {
    const { g } = this
    const labels = [...(scene.labels ?? [])]
    const tip = this.hover >= 0 && scene.tip?.(this.hover)
    if (tip) labels.push({ dot: this.hover, text: tip, at: 'above' })
    g.font = `700 ${size}px ${FONT}`
    g.textBaseline = 'middle'
    for (const { dot, text, at } of labels) {
      const cx = form.points[dot][0] * scale
      const cy = form.points[dot][1] * scale
      const width = g.measureText(text).width
      const gap = form.radii[dot] * scale * 1.2 + 8
      const left = at === 'left' ? cx - gap - width : at === 'right' ? cx + gap : cx - width / 2
      const x = Math.max(12 - this.origin![0], Math.min(this.width - 12 - width - this.origin![0], left))
      const y = at === 'below' ? cy + gap + 6 : at === 'above' ? cy - gap - 8 : cy
      g.fillStyle = ink.line
      g.beginPath()
      g.roundRect(x - 8, y - size * 0.8, width + 16, size * 1.6, 5)
      g.fill()
      g.fillStyle = ink.ground
      g.fillText(text, x, y + 1)
    }
  }
}
