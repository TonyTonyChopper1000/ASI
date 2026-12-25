import { stalledCommitments } from './sample/commitments'
import { company } from './sample/company'
import { decisions } from './sample/decisions'
import { portfolio } from './sample/figures'
import { sectors } from './sample/sectors'
import { signals } from './sample/signals'
import { compose } from '@/domain/answer'
import { buildGraph, describe, findNodes } from '@/domain/knowledge'
import { understand } from '@/domain/understand'
import type { IntelligenceSource } from './source'

export const sampleSource: IntelligenceSource = {
  portfolio: async () => portfolio,
  sectors: async () => sectors,
  signals: async () => ({ updatedAt: null, signals }),
  investorNews: async () => signals,
  stalledCommitments: async () => stalledCommitments,
  decisions: async () => decisions,
  async graph() {
    const { signals } = await this.signals()
    return buildGraph({ sectors, signals, stalled: stalledCommitments, decisions, company })
  },
  async ask(question, topic) {
    const found = understand(question, sectors)
    if (!found.report || found.report === 'graph') {
      const graph = await this.graph()
      const nodeIds = findNodes(question, graph).slice(0, 2)
      if (found.report || nodeIds.length) return { ...topic, report: 'graph', nodeIds, say: describe(graph, nodeIds) }
    }
    // A question that names nobody carries on about whoever came up last.
    const about = found.sectorId || found.investorId ? found : { report: found.report, sectorId: topic.sectorId, investorId: topic.investorId }
    const live = await this.signals()
    return compose(about, { sectors, signals: live.signals, stalled: stalledCommitments, decisions })
  },
}
