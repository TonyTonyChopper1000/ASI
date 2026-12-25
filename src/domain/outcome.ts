import type { PublicFigures } from './types'

/** Value being built if `count` projects are grounded, using the average value of a project still waiting. */
export function groundedValueAt(count: number, f: PublicFigures): number {
  const average = (f.promisedValue - f.groundedValue) / (f.proposals - f.grounded)
  return f.groundedValue + (count - f.grounded) * average
}
