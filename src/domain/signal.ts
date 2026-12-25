import { investorLabel } from './investor'
import type { Sector, Signal, SignalFeed } from './types'

const DAY = 86_400_000

/** Who the signal is about: a real company, or a sample investor. */
export function signalName(signal: Signal, sectors: Sector[]): string {
  if (signal.company) return signal.company
  const investor = sectors.find((s) => s.id === signal.sectorId)?.investors.find((i) => i.id === signal.investorId)
  return investor ? investorLabel(investor) : 'Unknown company'
}

export function seenLabel({ when, seenAt }: Pick<Signal, 'when' | 'seenAt'>, now: Date): string {
  if (!seenAt) return when ?? 'Date unknown'
  const days = Math.floor((now.getTime() - Date.parse(seenAt)) / DAY)
  return days < 1 ? 'Today' : days === 1 ? 'Yesterday' : `${days} days ago`
}

export const feedLabel = ({ updatedAt }: SignalFeed) =>
  updatedAt ? `Live news, updated ${new Date(updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}` : 'Sample data'
