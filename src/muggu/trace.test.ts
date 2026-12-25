import { describe, expect, it } from 'vitest'
import { DOTS, FORMS, investorDot, readDot, type FormKey } from './forms'
import { trace } from './trace'

describe.each(Object.keys(FORMS) as FormKey[])('%s', (key) => {
  const form = FORMS[key]()
  const line = trace(form)

  it('is a tree of 64 dots', () => {
    expect(form.points).toHaveLength(DOTS)
    expect(form.links).toHaveLength(DOTS - 1)
    expect(line.parents.filter((p) => p < 0)).toHaveLength(1)
  })

  it('is one line that passes every link once in each direction', () => {
    const passes = line.owners.filter(([u, v], i) => {
      const [pu, pv] = line.owners.at(i - 1)!
      return u !== pu || v !== pv
    })
    expect(passes).toHaveLength(2 * form.links.length)
    expect(new Set(passes.map(String)).size).toBe(2 * form.links.length)
  })

  it('has no broken coordinates', () => {
    expect(line.curve.flat().every(Number.isFinite)).toBe(true)
  })
})

it('reads a dot back to its sector and investor', () => {
  expect(readDot(investorDot(6, 7))).toEqual({ sector: 6, investor: 7 })
  expect(readDot(1)).toEqual({ sector: 0 })
  expect(readDot(0)).toBeNull()
})
