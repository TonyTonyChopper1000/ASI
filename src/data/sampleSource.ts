import { stalledCommitments } from './sample/commitments'
import { decisions } from './sample/decisions'
import { publicFigures } from './sample/figures'
import { sectors } from './sample/sectors'
import { serviceGroups } from './sample/services'
import { signals } from './sample/signals'
import type { IntelligenceSource } from './source'

export const sampleSource: IntelligenceSource = {
  publicFigures: async () => publicFigures,
  sectors: async () => sectors,
  signals: async () => signals,
  stalledCommitments: async () => stalledCommitments,
  decisions: async () => decisions,
  serviceGroups: async () => serviceGroups,
}
