import { expect, it } from 'vitest'
import { sectors } from '@/data/sample/sectors'
import { buildGraph, connected } from './graph'

const { nodes, edges } = buildGraph(sectors[0], sectors[0].investors[0])

it('links only nodes that exist, always left to right', () => {
  const column = (id: string) => nodes.find((n) => n.id === id)!.column
  for (const [from, to] of edges) expect(column(to)).toBe(column(from) + 1)
})

it('follows one need to its own answer and not to the others', () => {
  expect([...connected('need-1', edges)].sort()).toEqual(['answer-1', 'investor', 'need-1', 'place', 'proposal', 'signal'])
})
