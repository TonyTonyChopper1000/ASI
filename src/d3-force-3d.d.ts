declare module 'd3-force-3d' {
  export interface Force { strength(value: number | ((item: never) => number)): this; distance(value: number | ((item: never) => number)): this; id(value: (node: never) => string): this }
  export interface Simulation { force(name: string, force: unknown): this; stop(): this; tick(times?: number): this }
  export function forceSimulation(nodes: object[], dimensions?: number): Simulation
  export function forceLink(links: object[]): Force
  export function forceManyBody(): Force
  export function forceX(x?: number): Force
  export function forceY(y?: number): Force
  export function forceZ(z?: number): Force
  export function forceCollide(radius: (node: never) => number): Force
}
