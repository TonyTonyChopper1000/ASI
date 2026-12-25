import type { Decision, PublicFigures, Sector, ServiceGroup, Signal, StalledCommitment } from '@/domain/types'

/**
 * Everything the interface needs to know, and the only door it comes through.
 * To add live intelligence, implement this against your API and return it from `index.ts`.
 * Methods can move over one at a time: `{ ...sampleSource, signals: () => fetch(...) }`.
 */
export interface IntelligenceSource {
  publicFigures(): Promise<PublicFigures>
  sectors(): Promise<Sector[]>
  signals(): Promise<Signal[]>
  stalledCommitments(): Promise<StalledCommitment[]>
  decisions(): Promise<Decision[]>
  serviceGroups(): Promise<ServiceGroup[]>
}
