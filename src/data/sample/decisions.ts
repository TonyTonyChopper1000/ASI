import type { Decision } from '@/domain/types'

/** Sample. */
export const decisions: Decision[] = [
  {
    id: 'release-water-for-the-display-plant',
    sectorId: 'chips',
    what: 'Release water for the display plant',
    why: 'Unblocks the oldest stalled project in the south.',
    town: 'Sri City',
    approvedLabel: 'Sent to Water Resources',
  },
  {
    id: 'meet-the-gulf-ai-fund-first-at-davos',
    sectorId: 'ai',
    what: 'Meet the Gulf AI fund first at Davos',
    why: 'Its decision is due before the end of March.',
    town: 'Visakhapatnam',
    approvedLabel: 'First slot held',
  },
  {
    id: 'name-one-officer-for-the-lepakshi-clearances',
    sectorId: 'defence',
    what: 'Name one officer for the Lepakshi clearances',
    why: 'Three aerospace firms are waiting on the same answer.',
    town: 'Lepakshi',
    approvedLabel: 'Nomination requested',
  },
]
