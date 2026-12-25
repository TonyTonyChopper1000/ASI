import { expect, it } from 'vitest'
import { sectors } from '@/data/sample/sectors'
import { signals } from '@/data/sample/signals'
import { placeSignals, RINGS } from './layout'

const placed = placeSignals(signals, sectors)

it('keeps every signal inside the ring for its urgency', () => {
  expect(placed).toHaveLength(signals.length)
  for (const { signal, x, y } of placed) {
    const ring = RINGS.find((r) => r.urgency === signal.urgency)!
    expect(Math.hypot(x, y)).toBeGreaterThan(ring.inner)
    expect(Math.hypot(x, y)).toBeLessThan(ring.outer)
  }
})

it('leaves room between any two signals', () => {
  placed.forEach((a, i) => placed.slice(0, i).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(34)))
})
