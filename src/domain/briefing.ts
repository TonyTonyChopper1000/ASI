import type { Profile } from './types'

export const MEETING_MINUTES = 30

interface Step {
  name: string
  from: number
  tip: string
  say: (p: Profile) => string
}

export const STEPS: Step[] = [
  { name: 'Open', from: 0, tip: 'Speak to their worry first. Leave the brochure closed.', say: (p) => p.opener },
  { name: 'Listen', from: 5, tip: 'Ask about this, then stay quiet. They will tell you the real condition.', say: (p) => `${p.worry}.` },
  { name: 'Offer', from: 12, tip: 'Offer only what the department has already cleared.', say: (p) => `${p.offer}.` },
  { name: 'Ask', from: 20, tip: 'One request. A small yes today beats a large maybe.', say: (p) => `${p.ask}.` },
  { name: 'Close', from: 26, tip: 'Name the officer, the date and the next call before you stand up.', say: () => 'You have one officer, one number and one date. We will call you on Monday.' },
]

/** The whole brief as plain text, for copying into a message or a document. */
export const briefText = (title: string, p: Profile) =>
  [title, ...STEPS.map((s, i) => `${s.from} to ${STEPS[i + 1]?.from ?? MEETING_MINUTES} min, ${s.name}: ${s.say(p)} (${s.tip})`)].join('\n')
