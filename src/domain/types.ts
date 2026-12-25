/** Figures the state has published. */
export interface PublicFigures {
  proposals: number
  converted: number
  grounded: number
  /** Values in lakh crore rupees. */
  promisedValue: number
  convertedValue: number
  groundedValue: number
  /** Opening day of the next Davos meeting, YYYY-MM-DD. */
  davosOpens: string
}

export interface Investor {
  id: string
  kind: string
  country: string
  /** Fit with Andhra Pradesh, 0 to 100. */
  fit: number
}

/** What the engine knows about how a sector's investors decide. */
export interface Profile {
  decides: string
  wants: string
  worry: string
  opener: string
  offer: string
  ask: string
}

export interface Match {
  need: string
  answer: string
}

export interface Sector {
  id: string
  name: string
  shortName: string
  place: string
  policy: string
  /** Best fit first. */
  investors: Investor[]
  profile: Profile
  matches: Match[]
}

export type Urgency = 'now' | 'prepare' | 'watch'

export interface Signal {
  id: string
  sectorId: string
  investorId: string
  urgency: Urgency
  when: string
  what: string
  /** Kind of document it was read in. */
  source: string
  move: string
}

export interface StalledCommitment {
  id: string
  sectorId: string
  investor: string
  stage: 'Signed' | 'Converted'
  blocker: string
  daysStuck: number
  owner: string
}

export interface Decision {
  id: string
  sectorId: string
  what: string
  why: string
  town: string
  approvedLabel: string
}
