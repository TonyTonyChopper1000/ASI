/** Every deal in progress, and how far each has come. */
export interface Portfolio {
  proposals: number
  converted: number
  grounded: number
  /** Values in billions of US dollars. */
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
  /** How well they fit what you offer, 0 to 100. */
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
  /** City that suits the sector best. */
  place: string
  /** What to put on the table. */
  proposal: string
  /** Best fit first. */
  investors: Investor[]
  profile: Profile
  matches: Match[]
}

export type Urgency = 'now' | 'prepare' | 'watch'

export interface Signal {
  id: string
  sectorId: string
  urgency: Urgency
  what: string
  /** Kind of document, or outlet, it was read in. */
  source: string
  move: string
  /** Sample signals point at a sample investor and carry a ready-made date. */
  investorId?: string
  when?: string
  /** Live signals name a real company and link to the article. */
  company?: string
  url?: string
  seenAt?: string
}

export interface SignalFeed {
  /** When the news was last read. null for sample signals. */
  updatedAt: string | null
  /** Most urgent first. */
  signals: Signal[]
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
  approvedLabel: string
}

export type ReportId = 'radar' | 'investors' | 'ceo' | 'match' | 'meeting' | 'mou' | 'leadership'

/** What the conversation is about so far, so "prepare me for the meeting" knows which one. */
export interface Topic {
  sectorId: string | null
  investorId: string | null
}

export interface Answer extends Topic {
  /** The report that shows it, or null when the question was not understood. */
  report: ReportId | null
  /** Said aloud and shown above the report. */
  say: string
}
