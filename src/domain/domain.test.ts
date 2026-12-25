import { describe, expect, it } from 'vitest'
import { publicFigures } from '@/data/sample/figures'
import { STEPS, stepAt } from './briefing'
import { davosCountdown } from './davos'
import { groundedValueAt } from './outcome'

describe('groundedValueAt', () => {
  it('starts at today and ends at everything promised', () => {
    expect(groundedValueAt(publicFigures.grounded, publicFigures)).toBeCloseTo(7.3)
    expect(groundedValueAt(publicFigures.proposals, publicFigures)).toBeCloseTo(22.6)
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

it('puts every minute of the meeting in the right step', () => {
  expect([0, 4, 5, 12, 25, 26, 30].map((m) => STEPS[stepAt(m)].name)).toEqual(['Open', 'Open', 'Listen', 'Offer', 'Ask', 'Close', 'Close'])
})
