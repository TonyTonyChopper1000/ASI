import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, forceZ } from 'd3-force-3d'
import type { KnowledgeGraph } from '@/domain/types'

export interface Point { x: number; y: number; z: number }

/** Places linked things near each other and pushes the rest apart. The same graph always gives the same shape. */
export function arrange({ nodes, links }: KnowledgeGraph): Map<string, Point> {
  const points = nodes.map((n) => ({ id: n.id }) as { id: string } & Point)
  forceSimulation(points, 3)
    .force('links', forceLink(links.map((l) => ({ source: l.from, target: l.to }))).id((n: { id: string }) => n.id).distance(46))
    .force('apart', forceManyBody().strength(-190))
    .force('room', forceCollide(() => 15))
    .force('x', forceX().strength(0.045))
    .force('y', forceY().strength(0.09))
    .force('z', forceZ().strength(0.07))
    .stop()
    .tick(260)
  return new Map(points.map(({ id, x, y, z }) => [id, { x, y, z }]))
}

/** Radius of a point, from how much hangs on it. */
export const sizeOf = (connections: number) => 5.5 + Math.min(11, Math.sqrt(connections) * 2.7)
