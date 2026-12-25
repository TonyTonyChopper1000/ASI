import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useSectors } from '@/data'

export const PANELS = { radar: 'Radar', pipeline: 'Pipeline', decisions: 'Decisions', stalled: 'Stalled projects', map: 'Map' } as const
export type PanelId = keyof typeof PANELS

interface Workspace {
  /** Sector the dashboard is generated for. null means all. */
  focus: string | null
  hidden: PanelId[]
  signalId: string | null
  sectorId: string
  investorId: string | null
  approved: string[]
  setFocus: (id: string | null) => void
  togglePanel: (id: PanelId) => void
  openSignal: (id: string) => void
  selectInvestor: (sectorId: string, investorId?: string) => void
  toggleApproved: (id: string) => void
}

const toggled = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item])

/** What the person is looking at. Only their layout and focus are remembered between visits. */
export const useWorkspace = create<Workspace>()(
  persist(
    (set) => ({
      focus: null,
      hidden: [],
      signalId: null,
      sectorId: 'chips',
      investorId: null,
      approved: [],
      setFocus: (focus) => set({ focus, signalId: null }),
      togglePanel: (id) => set((s) => ({ hidden: toggled(s.hidden, id) })),
      openSignal: (signalId) => set({ signalId }),
      selectInvestor: (sectorId, investorId) => set({ sectorId, investorId: investorId ?? null }),
      toggleApproved: (id) => set((s) => ({ approved: toggled(s.approved, id) })),
    }),
    { name: 'asi-workspace', partialize: ({ focus, hidden }) => ({ focus, hidden }) },
  ),
)

/** The chosen investor resolved against the data, always one that exists. */
export function useInvestor() {
  const sectors = useSectors()
  const { sectorId, investorId } = useWorkspace()
  const sector = sectors.find((s) => s.id === sectorId) ?? sectors[0]
  return { sector, investor: sector.investors.find((i) => i.id === investorId) ?? sector.investors[0] }
}
