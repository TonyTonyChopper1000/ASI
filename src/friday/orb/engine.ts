import { buildDashes, FLOATS } from './dashes'
import { BUBBLE_FRAGMENT, BUBBLE_VERTEX, CORE_FRAGMENT, CORE_VERTEX } from './shaders'

/** What the orb should be doing. The engine eases towards it. */
export interface Mood {
  /** 0 is the glass bubble, 1 is the amber core. */
  morph: number
  /** 0 asleep, 1 awake. */
  wake: number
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
    attribute: (name: string) => gl.getAttribLocation(program, name),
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
  const bubble = link(gl, BUBBLE_VERTEX, BUBBLE_FRAGMENT)
  const core = link(gl, CORE_VERTEX, CORE_FRAGMENT)
  const dashes = buildDashes()

  const corners = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, corners)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const quad = () => {
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, corners)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    return vao
  }
  const flat = quad()
  const many = quad()
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, dashes, gl.STATIC_DRAW)
  ;['orbit', 'stroke', 'trait'].forEach((name, i) => {
    const attribute = core.attribute(name)
    gl.enableVertexAttribArray(attribute)
    gl.vertexAttribPointer(attribute, 4, gl.FLOAT, false, FLOATS * 4, i * 16)
    gl.vertexAttribDivisor(attribute, 1)
  })
  gl.enable(gl.BLEND)

  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const now = { ...first }
  let goal = first
  let level = 0
  let push = 0
  let time = 0
  let spin = 0
  let last = 0
  let frame = 0

  const draw = (stamp: number) => {
    frame = requestAnimationFrame(draw)
    const step = Math.min((stamp - last) / 1000, 0.05)
    last = stamp
    const pace = calm.matches ? 0.12 : 1
    const ease = 1 - Math.exp(-step * 3)
    // The conversion runs at an even speed so every spark is seen leaving the glass.
    now.morph += Math.sign(goal.morph - now.morph) * Math.min(Math.abs(goal.morph - now.morph), step * (calm.matches ? 9 : 0.75))
    now.wake += (goal.wake - now.wake) * ease
    now.spin += (goal.spin - now.spin) * ease
    push *= Math.exp(-step * 4.5)
    level += ((calm.matches ? 0 : push) - level) * (1 - Math.exp(-step * 14))
    time += step * pace * (0.55 + 0.45 * now.wake)
    spin += step * pace * now.spin

    const size = Math.round(Math.min(canvas.clientWidth * Math.min(devicePixelRatio, 2), 1500)) || 1
    if (canvas.width !== size) canvas.width = canvas.height = size
    gl.viewport(0, 0, size, size)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)

    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    bubble.use()
    bubble.uniform('time', time)
    bubble.uniform('morph', now.morph)
    bubble.uniform('level', level)
    bubble.uniform('wake', now.wake)
    gl.bindVertexArray(flat)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

    if (now.morph > 0.01) {
      gl.blendFunc(gl.ONE, gl.ONE)
      core.use()
      core.uniform('time', time)
      core.uniform('spin', spin)
      core.uniform('morph', now.morph)
      core.uniform('level', level)
      gl.bindVertexArray(many)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, dashes.length / FLOATS)
    }
  }
  frame = requestAnimationFrame(draw)

  return {
    set: (mood) => void (goal = mood),
    pulse: (strength) => void (push = Math.min(1, push + strength)),
    stop: () => cancelAnimationFrame(frame),
  }
}
