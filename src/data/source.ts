import type { Answer, Decision, KnowledgeGraph, Portfolio, Sector, Signal, SignalFeed, StalledCommitment, Topic } from '@/domain/types'

/**
 * Everything the interface needs to know, and the only door it comes through.
 * To add live intelligence, implement this against your API and return it from `index.ts`.
 * Methods can move over one at a time: `{ ...sampleSource, signals: () => fetch(...) }`.
 */
export interface IntelligenceSource {
  portfolio(): Promise<Portfolio>
  sectors(): Promise<Sector[]>
  signals(): Promise<SignalFeed>
  /** The latest news about the ranked investors, linked by `investorId`. */
  investorNews(): Promise<Signal[]>
  /** Everything known, and how it is connected. */
  graph(): Promise<KnowledgeGraph>
  stalledCommitments(): Promise<StalledCommitment[]>
  decisions(): Promise<Decision[]>
  /** Answers a spoken or typed question: which report to open and what Friday says. Your own intelligence goes here. */
  ask(question: string, topic: Topic): Promise<Answer>
}
