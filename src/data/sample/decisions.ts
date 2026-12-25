import type { Decision } from '@/domain/types'

/** Sample. */
export const decisions: Decision[] = [
  {
    id: 'fund-the-water-link-for-the-display-plant',
    sectorId: 'chips',
    what: 'Fund the water link for the display plant',
    why: 'Unblocks the longest stalled deal in the portfolio.',
    approvedLabel: 'Funding released',
  },
  {
    id: 'meet-the-gulf-ai-fund-first-at-davos',
    sectorId: 'ai',
    what: 'Meet the Gulf AI fund first at Davos',
    why: 'Its decision is due before the end of March.',
    approvedLabel: 'First slot held',
  },
  {
    id: 'name-one-lead-for-the-toulouse-test-programme',
    sectorId: 'defence',
    what: 'Name one lead for the Toulouse test programme',
    why: 'Three aerospace firms are waiting on the same answer.',
    approvedLabel: 'Lead requested',
  },
]
