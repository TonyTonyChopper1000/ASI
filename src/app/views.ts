import { lazy, useSyncExternalStore } from 'react'

/** Each view is its own download, fetched when first opened. */
export const VIEWS = [
  { id: 'overview', name: 'Overview', View: lazy(() => import('@/features/overview/OverviewView')) },
  { id: 'radar', name: 'Radar', View: lazy(() => import('@/features/radar/RadarView')) },
  { id: 'investors', name: 'Investors', View: lazy(() => import('@/features/investors/InvestorsView')) },
  { id: 'meeting', name: 'Meetings', View: lazy(() => import('@/features/meeting/MeetingView')) },
  { id: 'commitments', name: 'Commitments', View: lazy(() => import('@/features/commitments/CommitmentsView')) },
]

const subscribe = (notify: () => void) => {
  addEventListener('hashchange', notify)
  return () => removeEventListener('hashchange', notify)
}

/** The open view lives in the address, so it can be bookmarked and the back button works. */
export function useView() {
  const hash = useSyncExternalStore(subscribe, () => location.hash.slice(1))
  return VIEWS.find((v) => v.id === hash) ?? VIEWS[0]
}
