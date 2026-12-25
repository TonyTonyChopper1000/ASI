import type { Answer, Decision, PublicFigures, Sector, SignalFeed, StalledCommitment, Topic } from '@/domain/types'

/**
 * Everything the interface needs to know, and the only door it comes through.
 * To add live intelligence, implement this against your API and return it from `index.ts`.
 * Methods can move over one at a time: `{ ...sampleSource, signals: () => fetch(...) }`.
 */
export interface IntelligenceSource {
  publicFigures(): Promise<PublicFigures>
  sectors(): Promise<Sector[]>
  signals(): Promise<SignalFeed>
  stalledCommitments(): Promise<StalledCommitment[]>
  decisions(): Promise<Decision[]>
  /** Answers a spoken or typed question: which report to open and what Friday says. Your own intelligence goes here. */
  ask(question: string, topic: Topic): Promise<Answer>
}
