import { create } from 'zustand'
import { useSectors } from '@/data'

interface Selection {
  sectorId: string
  /** null means the sector's best fit. */
  investorId: string | null
  select: (sectorId: string, investorId?: string) => void
}

/** The sector and investor the whole page is currently about. */
export const useSelectionStore = create<Selection>((set) => ({
  sectorId: 'chips',
  investorId: null,
  select: (sectorId, investorId) => set({ sectorId, investorId: investorId ?? null }),
}))

/** The selection resolved against the data, always pointing at something that exists. */
export function useSelection() {
  const sectors = useSectors()
  const { sectorId, investorId, select } = useSelectionStore()
  const sectorIndex = Math.max(0, sectors.findIndex((s) => s.id === sectorId))
  const sector = sectors[sectorIndex]
  const investorIndex = Math.max(0, sector.investors.findIndex((i) => i.id === investorId))
  return { sectors, sector, sectorIndex, investor: sector.investors[investorIndex], investorIndex, select }
}
