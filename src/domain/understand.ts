import type { ReportId, Sector } from './types'

/* A small stand-in for real language understanding: it scores words. Replace it by answering `ask` from your own intelligence. */

const WORDS: Record<ReportId, RegExp[]> = {
  radar: [/\b(chang\w*|happen\w*|new|news|latest|signals?|radar|opportunit\w*)\b/g, /\b(this week|going on)\b/g],
  graph: [/\b(connect\w*|connections?|link\w*|relat\w*|graph|network|path|between)\b/g, /\bhow (is|are)\b/g],
  investors: [/\b(investors?|compan(y|ies)|firms?|fund|rank\w*|best|target)\b/g, /\b(meet|call|approach|contact) first\b/g, /\bwho (should|do|can)\b/g],
  ceo: [/\b(ceo|chief executive|chairman|chairperson|founder|boss|decides?|worr(y|ies|ied)|concerns?)\b/g, /\bwhat (does|do|did) .*\b(want|care)\b/g],
  match: [/\b(why|right|match\w*|fit|fits|choose|suit\w*|offer|advantage)\b/g],
  meeting: [/\b(meeting|prepare|brief|briefing|agenda|talking points|say to|pitch)\b/g],
  mou: [/\b(mous?|deals?|stuck|stalled|delay\w*|blocked|pending|projects?|commitments?|agreements?|grounded|converted|progress|track)\b/g],
  leadership: [/\b(decisions?|decide|approve|approval|priorit\w*|overview|summary|dashboard|status)\b/g, /\b(needs? my|for me|today)\b/g],
}

const SECTORS: Record<string, RegExp> = {
  ai: /\b(ai|a\.i\.|artificial intelligence|data cent(re|er)s?|cloud)\b/,
  energy: /\b(energy|hydrogen|solar|wind|renewables?|ammonia|power)\b/,
  chips: /\b(chips?|semiconductors?|electronics|display)\b/,
  ports: /\b(ports?|logistics|shipping|shipbuilding|cargo)\b/,
  defence: /\b(defen[cs]e|aerospace|drones?|aircraft|satellites?|space)\b/,
  pharma: /\b(pharma\w*|biotech|vaccines?|drugs?|medical)\b/,
  food: /\b(food|agri\w*|farm\w*|seafood|fruit|dairy|irrigation)\b/,
}

export interface Understood {
  report: ReportId | null
  sectorId: string | null
  investorId: string | null
}

export function understand(question: string, sectors: Sector[]): Understood {
  const q = question.toLowerCase()
  const scores = (Object.keys(WORDS) as ReportId[]).map((report) => ({ report, score: WORDS[report].reduce((sum, w) => sum + (q.match(w)?.length ?? 0), 0) }))
  const best = scores.reduce((a, b) => (b.score > a.score ? b : a))
  const investor = sectors.flatMap((s) => s.investors.map((i) => ({ sector: s, investor: i }))).find((x) => q.includes(x.investor.kind.toLowerCase()))
  const sectorId = investor?.sector.id ?? sectors.find((s) => SECTORS[s.id]?.test(q))?.id ?? null
  // Naming only an investor or a sector is a question too.
  const report = best.score ? best.report : investor ? 'ceo' : sectorId ? 'radar' : null
  return { report, sectorId, investorId: investor?.investor.id ?? null }
}

/** Things said to Friday herself rather than asked. */
export function command(text: string): 'home' | 'sleep' | null {
  const t = text.toLowerCase().replace(/[^a-z ]/g, '').replace(/\b(hey|hi|ok|okay|please|friday)\b/g, '').trim()
  if (/^(go )?(back|home)$|^start (again|over)$/.test(t)) return 'home'
  if (/^(stop|sleep|goodbye|bye|go to sleep|thats all|thank you|thanks)$/.test(t)) return 'sleep'
  return null
}
