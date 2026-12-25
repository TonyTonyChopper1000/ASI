import type { Investor } from './types'

export const investorLabel = (i: Investor) => `${i.kind}, ${i.country}`
