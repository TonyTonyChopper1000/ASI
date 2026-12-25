import { lazy, type ComponentType } from 'react'
import type { ReportId } from '@/domain/types'

/** Which report answers which kind of question. Each is its own download. */
export const REPORTS: Record<ReportId, { View: ComponentType; scope: 'sector' | 'investor' | 'graph' }> = {
  radar: { View: lazy(() => import('./RadarReport')), scope: 'sector' },
  graph: { View: lazy(() => import('./knowledge/GraphReport')), scope: 'graph' },
  investors: { View: lazy(() => import('./InvestorsReport')), scope: 'sector' },
  ceo: { View: lazy(() => import('./CeoReport')), scope: 'investor' },
  match: { View: lazy(() => import('./MatchReport')), scope: 'investor' },
  meeting: { View: lazy(() => import('./MeetingReport')), scope: 'investor' },
  mou: { View: lazy(() => import('./MouReport')), scope: 'sector' },
  leadership: { View: lazy(() => import('./LeadershipReport')), scope: 'sector' },
}
