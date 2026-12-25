import type { ServiceGroup } from '@/domain/types'

/** Our reading of each company’s primary offering. */
export const serviceGroups: ServiceGroup[] = [
  { names: 'OpenAI, Google Gemini, Perplexity', offering: 'AI-powered deep research', reach: 2 },
  { names: 'Elicit, Consensus', offering: 'Academic literature review and evidence', reach: 2 },
  { names: 'Patsnap, Clarivate, IQVIA', offering: 'Patent, scientific and healthcare intelligence', reach: 2 },
  { names: 'AlphaSense', offering: 'Market intelligence with expert insights', reach: 2 },
  {
    names: 'Aranca, Evalueserve, PreScouter, FutureBridge',
    offering: 'Analysts, technology scouting and custom research',
    reach: 2,
  },
  { names: 'GLG, Kolabtree', offering: 'Experts and scientists on demand', reach: 2 },
]
