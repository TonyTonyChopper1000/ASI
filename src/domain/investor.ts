import type { Investor, Sector } from './types'

export const investorLabel = (i: Investor) => `${i.kind}, ${i.country}`

const WITH_THE = /^(United|UAE|Netherlands)/

/** "the chip packager from Taiwan" */
export function spokenInvestor({ kind, country }: Investor) {
  const name = /^[A-Z][A-Z]/.test(kind) ? kind : kind[0].toLowerCase() + kind.slice(1)
  return `the ${name} from ${WITH_THE.test(country) ? 'the ' : ''}${country}`
}

export interface Placed {
  sector: Sector
  investor: Investor
}

export function findInvestor(sectors: Sector[], id: string): Placed | null {
  for (const sector of sectors) for (const investor of sector.investors) if (investor.id === id) return { sector, investor }
  return null
}

/** Strongest fit in one sector, or in all of them. */
export const bestInvestor = (sectors: Sector[], sectorId: string | null): Placed =>
  sectors
    .filter((s) => !sectorId || s.id === sectorId)
    .map((sector) => ({ sector, investor: sector.investors[0] }))
    .reduce((a, b) => (b.investor.fit > a.investor.fit ? b : a))
