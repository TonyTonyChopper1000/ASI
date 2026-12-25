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
  const bubble = link(gl, VERTEX, FRAGMENT)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  bubble.use()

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
    now.busy += (goal.busy - now.busy) * ease
    now.wake += (goal.wake - now.wake) * ease
    now.spin += (goal.spin - now.spin) * ease
    push *= Math.exp(-step * 4.5)
    level += ((calm.matches ? 0 : push) - level) * (1 - Math.exp(-step * 14))
    time += step * pace * (0.6 + 0.4 * now.wake + 1.6 * now.busy + level)
    spin += step * pace * now.spin

    const size = Math.round(Math.min(canvas.clientWidth * Math.min(devicePixelRatio, 2), 1500)) || 1
    if (canvas.width !== size) canvas.width = canvas.height = size
    gl.viewport(0, 0, size, size)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)

    bubble.uniform('time', time)
    bubble.uniform('spin', spin)
    bubble.uniform('busy', now.busy)
    bubble.uniform('level', level)
    bubble.uniform('wake', now.wake)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  frame = requestAnimationFrame(draw)

  return {
    set: (mood) => void (goal = mood),
    pulse: (strength) => void (push = Math.min(1, push + strength)),
    stop: () => cancelAnimationFrame(frame),
  }
}
