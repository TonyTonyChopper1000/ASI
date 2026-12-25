import { useSuspenseQuery } from '@tanstack/react-query'
import { sampleSource } from './sampleSource'
import type { IntelligenceSource } from './source'

const source: IntelligenceSource = sampleSource

/* Components using these suspend while loading; <Boundary> shows the waiting and failed states. */
export const usePublicFigures = () => useSuspenseQuery({ queryKey: ['public-figures'], queryFn: source.publicFigures }).data
export const useSectors = () => useSuspenseQuery({ queryKey: ['sectors'], queryFn: source.sectors }).data
export const useSignals = () => useSuspenseQuery({ queryKey: ['signals'], queryFn: source.signals }).data
export const useStalledCommitments = () => useSuspenseQuery({ queryKey: ['stalled-commitments'], queryFn: source.stalledCommitments }).data
export const useDecisions = () => useSuspenseQuery({ queryKey: ['decisions'], queryFn: source.decisions }).data
export const useServiceGroups = () => useSuspenseQuery({ queryKey: ['service-groups'], queryFn: source.serviceGroups }).data
