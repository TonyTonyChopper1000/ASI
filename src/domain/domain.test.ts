import { describe, expect, it } from 'vitest'
import { portfolio } from '@/data/sample/figures'
import { sectors } from '@/data/sample/sectors'
import { signals } from '@/data/sample/signals'
import { briefText } from './briefing'
import { davosCountdown } from './davos'
import { groundedValueAt } from './outcome'
import { seenLabel } from './signal'

describe('groundedValueAt', () => {
  it('starts at today and ends at everything promised', () => {
    expect(groundedValueAt(portfolio.grounded, portfolio)).toBeCloseTo(portfolio.groundedValue)
    expect(groundedValueAt(portfolio.proposals, portfolio)).toBeCloseTo(portfolio.promisedValue)
  })
})

describe('davosCountdown', () => {
  it.each([
    [new Date(2026, 11, 25, 23, 59), '24 days to Davos'],
    [new Date(2027, 0, 17), 'Davos opens tomorrow'],
    [new Date(2027, 0, 22), 'Davos is on now'],
    [new Date(2027, 0, 23), 'The work after Davos has begun'],
  ])('%s', (now, text) => expect(davosCountdown('2027-01-18', now)).toBe(text))
})

it('writes a brief that covers the whole half hour', () => {
  const lines = briefText('Title', sectors[0].profile).split('\n')
  expect(lines).toHaveLength(6)
  expect(lines[1]).toMatch(/^0 to 5 min, Open/)
  expect(lines[5]).toMatch(/^26 to 30 min, Close/)
})

it('points every signal at an investor in its own sector', () => {
  for (const s of signals) expect(sectors.find((x) => x.id === s.sectorId)?.investors.some((i) => i.id === s.investorId), s.id).toBe(true)
})

it('dates a live signal from when it was seen', () => {
  const signal = { ...signals[0], seenAt: '2026-12-20T12:00:00Z' }
  expect(seenLabel(signal, new Date('2026-12-20T18:00:00Z'))).toBe('Today')
  expect(seenLabel(signal, new Date('2026-12-23T18:00:00Z'))).toBe('3 days ago')
})
