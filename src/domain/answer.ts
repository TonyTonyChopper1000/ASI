import { bestInvestor, findInvestor, spokenInvestor } from './investor'
import { signalName } from './signal'
import type { Answer, Decision, Sector, Signal, StalledCommitment } from './types'
import type { Understood } from './understand'

interface Known {
  sectors: Sector[]
  signals: Signal[]
  stalled: StalledCommitment[]
  decisions: Decision[]
}

/** Lowers the first letter unless the word is an abbreviation, so a phrase can sit inside a sentence. */
export const inSentence = (text: string) => (/^[A-Z][A-Z]/.test(text) ? text : text[0].toLowerCase() + text.slice(1))
const upper = (text: string) => text[0].toUpperCase() + text.slice(1)
const list = (items: string[]) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`)
const NUMBERS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
const count = (n: number, thing: string) => `${NUMBERS[n] ?? n} ${thing}${n === 1 ? '' : 's'}`

/** Puts the answer first, in words short enough to say aloud. */
export function compose({ report, sectorId, investorId }: Understood, known: Known): Answer {
  const { sectors } = known
  const inSector = <T extends { sectorId: string }>(items: T[]) => items.filter((i) => !sectorId || i.sectorId === sectorId)
  const { sector, investor } = (report !== 'investors' && investorId && findInvestor(sectors, investorId)) || bestInvestor(sectors, sectorId)
  const where = sectorId ? ` in ${inSentence(sectors.find((s) => s.id === sectorId)!.name)}` : ''
  const about = { sectorId, investorId: investor.id }
  const { profile } = sector

  switch (report) {
    case 'radar': {
      const now = inSector(known.signals).filter((s) => s.urgency === 'now')
      if (!now.length) return { report, ...about, say: `Nothing urgent${where} this week. I have put what to watch on the radar.` }
      const [first] = now
      const placed = first.investorId && findInvestor(sectors, first.investorId)
      const name = placed ? spokenInvestor(placed.investor) : signalName(first, sectors)
      return { report, ...about, say: `${count(now.length, 'signal')}${where} ${now.length === 1 ? 'needs' : 'need'} you now. Start with ${name}. ${first.move}.` }
    }
    case 'investors': {
      const others = (sectorId ? sector.investors : sectors.map((s) => s.investors[0]).sort((a, b) => b.fit - a.fit)).filter((i) => i.id !== investor.id)
      return { report, ...about, say: `Meet ${spokenInvestor(investor)} first. It is the strongest fit${where}, at ${investor.fit} out of 100. Then ${spokenInvestor(others[0])}.` }
    }
    case 'ceo':
      return { report, ...about, say: `${upper(spokenInvestor(investor))} wants ${inSentence(profile.wants)}. The worry is ${inSentence(profile.worry)}. Speak to that first.` }
    case 'match':
      return { report, ...about, say: `You already have what ${spokenInvestor(investor)} needs: ${list(sector.matches.map((m) => inSentence(m.need)))}. Propose ${sector.place}, with ${inSentence(sector.proposal)}.` }
    case 'meeting':
      return { report, ...about, say: `You have thirty minutes with ${spokenInvestor(investor)}. Open with their worry, then listen. Leave with one thing: ${inSentence(profile.ask)}.` }
    case 'mou': {
      const [worst, ...rest] = inSector(known.stalled).sort((a, b) => b.daysStuck - a.daysStuck)
      if (!worst) return { report, ...about, say: `No deal is stuck${where}.` }
      return { report, ...about, say: `${count(rest.length + 1, 'deal')}${where} ${rest.length ? 'are' : 'is'} stuck. ${rest.length ? 'The longest wait is' : 'It is'} ${worst.daysStuck} days: ${inSentence(worst.blocker)}. ${upper(worst.owner)} can clear it.` }
    }
    case 'leadership': {
      const waiting = inSector(known.decisions)
      if (!waiting.length) return { report, ...about, say: `Nothing${where} is waiting for your decision.` }
      return { report, ...about, say: `${count(waiting.length, 'decision')}${where} ${waiting.length === 1 ? 'is' : 'are'} waiting for you. ${waiting.length > 1 ? 'First, ' : 'It is to '}${inSentence(waiting[0].what)}. ${waiting[0].why}` }
    }
    default:
      return { report: null, sectorId: null, investorId: null, say: 'I cannot answer that yet. Try one of these.' }
  }
}
