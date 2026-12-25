import { expect, it } from 'vitest'
import feed from '../../public/data/signals.json'
import { company } from '@/data/sample/company'
import { decisions } from '@/data/sample/decisions'
import { sectors } from '@/data/sample/sectors'
import { stalledCommitments as stalled } from '@/data/sample/commitments'
import { sampleSource } from '@/data/sampleSource'
import { buildGraph, describe as say, findNodes, linksOf, sentence, trace } from './knowledge'
import type { Signal } from './types'

const signal = (company: string, name: string, country?: string): Signal => ({ id: company, company, sectorId: 'chips', urgency: 'now', what: '', move: '', source: 'a.example', links: [{ says: 'builds in', kind: 'place', name, country }] })
const known = { sectors, stalled, decisions, company }
const small = buildGraph({ ...known, signals: [signal('Acme', 'Texas', 'United States'), signal('Beta', 'US'), { ...signal('Gamma', 'Oslo', 'Norway'), sectorId: 'food' }] })

it('gives one thing one point, whatever it is called', () => {
  expect(small.nodes.filter((n) => n.name === 'United States')).toHaveLength(1)
  expect(new Set(small.nodes.map((n) => n.id)).size).toBe(small.nodes.length)
})

it('has both ends of every connection, and nothing loose', () => {
  const live = buildGraph({ ...known, signals: feed.signals as Signal[] })
  for (const g of [small, live]) {
    const ids = new Set(g.nodes.map((n) => n.id))
    for (const l of g.links) expect([ids.has(l.from), ids.has(l.to), l.says.trim()]).toEqual([true, true, l.says])
    for (const n of g.nodes) expect(linksOf(g, n.id).length).toBeGreaterThan(0)
  }
})

it('finds the shortest way, and keeps samples out of real news', () => {
  const path = trace(small, 'organisation:acme', 'place:united-states')!
  expect(path.map((l) => sentence(small, l))).toEqual(['Acme builds in Texas', 'Texas is in the United States'])
  // Only made-up investors join these two.
  expect(trace(small, 'organisation:acme', 'organisation:gamma')).toBeNull()
  expect(trace(small, 'organisation:your-company', 'risk:logs-leave-the-eu')).not.toBeNull()
})

it('prefers what two things really share over their sector', () => {
  const live = buildGraph({ ...known, signals: feed.signals as Signal[] })
  const path = trace(live, 'organisation:desan-shipyard', 'organisation:rheinmetall')
  if (path) expect(path.some((l) => l.to.startsWith('sector:'))).toBe(false)
})

it('hears names inside a question', () => {
  expect(findNodes('How is Beta linked to acme?', small)).toEqual(['organisation:beta', 'organisation:acme'])
  expect(findNodes('Tell us about it', small)).toEqual([])
  expect(findNodes('Who builds in the US?', small)).toEqual(['place:united-states'])
})

it('answers by voice', async () => {
  const topic = { sectorId: null, investorId: null }
  expect(await sampleSource.ask('How is Supplier A connected to Subcontractor D?', topic)).toMatchObject({ report: 'graph', nodeIds: [expect.any(String), 'organisation:subcontractor-d'] })
  expect(say(small, ['organisation:acme', 'place:united-states'])).toBe('2 steps join them. Acme builds in Texas. Texas is in the United States.')
  expect(say(small, [])).toMatch(/^I am following \d+ things/)
})
