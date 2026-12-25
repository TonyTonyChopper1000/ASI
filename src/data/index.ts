import { useSuspenseQuery } from '@tanstack/react-query'
import { liveSignals } from './liveSignals'
import { sampleSource } from './sampleSource'
import type { IntelligenceSource } from './source'

const source: IntelligenceSource = {
  ...sampleSource,
  signals: async () => (await liveSignals()) ?? sampleSource.signals(),
}

/* Components using these suspend while loading; <Boundary> shows the waiting and failed states. */
/** Asks through the source so an answer and its report always share the same data. */
export const ask: IntelligenceSource['ask'] = (question, topic) => source.ask(question, topic)

export const usePortfolio = () => useSuspenseQuery({ queryKey: ['portfolio'], queryFn: source.portfolio }).data
export const useSectors = () => useSuspenseQuery({ queryKey: ['sectors'], queryFn: source.sectors }).data
export const useSignalFeed = () => useSuspenseQuery({ queryKey: ['signals'], queryFn: source.signals }).data
export const useInvestorNews = () => useSuspenseQuery({ queryKey: ['investor-news'], queryFn: source.investorNews }).data
export const useGraph = () => useSuspenseQuery({ queryKey: ['graph'], queryFn: () => source.graph() }).data
export const useSignals = () => useSignalFeed().signals
export const useStalledCommitments = () => useSuspenseQuery({ queryKey: ['stalled-commitments'], queryFn: source.stalledCommitments }).data
export const useDecisions = () => useSuspenseQuery({ queryKey: ['decisions'], queryFn: source.decisions }).data
