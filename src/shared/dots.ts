import { investorLabel } from '@/domain/investor'
import type { Sector } from '@/domain/types'
import { readDot } from '@/muggu/forms'

/** Names and selects dots in the forms that show sectors and investors. */
export const dotHandlers = (sectors: Sector[], select: (sectorId: string, investorId?: string) => void) => ({
  tip: (dot: number) => {
    const at = readDot(dot)
    if (!at) return 'Andhra Pradesh'
    const sector = sectors[at.sector]
    if (at.investor === undefined) return sector?.name
    const investor = sector?.investors[at.investor]
    return investor && investorLabel(investor)
  },
  onPick: (dot: number) => {
    const at = readDot(dot)
    const sector = at && sectors[at.sector]
    if (sector) select(sector.id, at.investor === undefined ? undefined : sector.investors[at.investor]?.id)
  },
})
