import type { ReportId } from './types'

export interface Question {
  report: ReportId
  /** What this kind of intelligence is called. */
  name: string
  ask: string
}

/** The questions Friday can answer today, in the order they are offered. */
export const QUESTIONS: Question[] = [
  { report: 'radar', name: 'Opportunity radar', ask: 'What changed this week?' },
  { report: 'graph', name: 'Knowledge graph', ask: 'How is everything connected?' },
  { report: 'investors', name: 'Investor intelligence', ask: 'Which investors should we meet first?' },
  { report: 'ceo', name: 'CEO intelligence', ask: 'What does their chief executive want?' },
  { report: 'match', name: 'AI matchmaking', ask: 'Why are we the right match?' },
  { report: 'meeting', name: 'Meeting copilot', ask: 'Prepare me for the meeting' },
  { report: 'mou', name: 'MoU tracker', ask: 'Which deals are stuck?' },
  { report: 'leadership', name: 'Leadership dashboard', ask: 'What needs my decision today?' },
]

/** What a leader would naturally ask next. */
export const NEXT: Record<ReportId, [ReportId, ReportId, ReportId]> = {
  radar: ['graph', 'investors', 'leadership'],
  graph: ['radar', 'match', 'leadership'],
  investors: ['ceo', 'match', 'meeting'],
  ceo: ['meeting', 'match', 'investors'],
  match: ['meeting', 'ceo', 'mou'],
  meeting: ['ceo', 'radar', 'mou'],
  mou: ['leadership', 'radar', 'investors'],
  leadership: ['mou', 'radar', 'investors'],
}

export const questionFor = (report: ReportId) => QUESTIONS.find((q) => q.report === report)!
