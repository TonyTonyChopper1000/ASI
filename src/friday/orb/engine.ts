import { FRAGMENT, VERTEX } from './shaders'

/** What the orb should be doing. The engine eases towards it. */
export interface Mood {
  /** 0 at rest, 1 while thinking. */
  busy: number
  /** 0 asleep, 1 awake. */
  wake: number
  /** Turning speed, in radians a second. */
  spin: number
}

export interface Engine {
  set: (mood: Mood) => void
  /** A push from a spoken or heard word, 0 to 1. */
  pulse: (strength: number) => void
  stop: () => void
}

function link(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()!
  for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, text)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.bindAttribLocation(program, 0, 'corner')
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`Orb shader: ${gl.getProgramInfoLog(program)}`)
  const found = new Map<string, WebGLUniformLocation | null>()
  return {
    use: () => gl.useProgram(program),
    uniform: (name: string, value: number) => {
      if (!found.has(name)) found.set(name, gl.getUniformLocation(program, name))
      gl.uniform1f(found.get(name)!, value)
    },
  }
}

/** Starts drawing. Returns null where the browser has no WebGL 2. */
export function startOrb(canvas: HTMLCanvasElement, first: Mood): Engine | null {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const prepare = () => {
    const program = link(gl, VERTEX, FRAGMENT)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    program.use()
    return program
  }
  let bubble = prepare()

  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const now = { ...first }
  let goal = first
  let level = 0
  let push = 0
  let time = 0
  let spin = 0
  let last = 0
  let frame = 0
  /** Share of full sharpness. Falls on a slow graphics chip, because smooth matters more than sharp. */
  let detail = 1
  let slow = 0
  let beat = 1.5
  const pointer = { x: 0, y: 0 }
  const lean = { x: 0, y: 0 }

  const draw = (stamp: number) => {
    frame = requestAnimationFrame(draw)
    const before = last || stamp
    const step = Math.min((stamp - before) / 1000, 0.05)
    last = stamp
    // Slower for people who ask for less motion, but never still: she has to look alive.
    const pace = calm.matches ? 0.5 : 1
    slow += (stamp - before - slow) * 0.08
    if (slow > 26 && detail > 0.3) {
      detail *= 0.8
      slow = 16
    }
    const ease = 1 - Math.exp(-step * 3)
    now.busy += (goal.busy - now.busy) * ease
    now.wake += (goal.wake - now.wake) * ease
    now.spin += (goal.spin - now.spin) * ease
    push *= Math.exp(-step * 4.5)
    // A small stir of her own every few seconds.
    beat -= step
    if (beat < 0) {
      push = Math.max(push, 0.4)
      beat = 2.2 + Math.random() * 2.4
    }
    lean.x += (pointer.x - lean.x) * ease
    lean.y += (pointer.y - lean.y) * ease
    level += ((calm.matches ? 0 : push) - level) * (1 - Math.exp(-step * 14))
    time += step * pace * (1.35 + 0.35 * now.wake + 1.5 * now.busy + 1.2 * level)
    spin += step * pace * now.spin

    // Small, she is cheap to draw, so only a large bubble gives up sharpness.
    const full = Math.min(canvas.clientWidth * Math.min(devicePixelRatio, 2), 1300)
    const size = Math.round(Math.max(full * detail, Math.min(full, 300))) || 1
    if (canvas.width !== size) canvas.width = canvas.height = size
    gl.viewport(0, 0, size, size)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)

    bubble.uniform('time', time)
    bubble.uniform('spin', spin)
    bubble.uniform('busy', now.busy)
    bubble.uniform('level', level)
    bubble.uniform('wake', now.wake)
    bubble.uniform('leanX', lean.x)
    bubble.uniform('leanY', lean.y)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  frame = requestAnimationFrame(draw)

  const follow = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    const near = (v: number) => Math.max(-1, Math.min(1, v))
    pointer.x = near((e.clientX - box.left - box.width / 2) / box.width)
    pointer.y = near(-(e.clientY - box.top - box.height / 2) / box.height)
  }
  // Browsers take the graphics chip away now and then, most often on phones. Carry on when it comes back.
  const lost = (e: Event) => {
    e.preventDefault()
    cancelAnimationFrame(frame)
  }
  const back = () => {
    bubble = prepare()
    last = 0
    frame = requestAnimationFrame(draw)
  }
  addEventListener('pointermove', follow, { passive: true })
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', back)

  return {
    set: (mood) => void (goal = mood),
    pulse: (strength) => void (push = Math.min(1, push + strength)),
    stop: () => {
      cancelAnimationFrame(frame)
      removeEventListener('pointermove', follow)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', back)
    },
  }
}
