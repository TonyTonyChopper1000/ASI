import type { StalledCommitment } from '@/domain/types'

/** Sample. */
export const stalledCommitments: StalledCommitment[] = [
  {
    id: 'display-maker-south-korea',
    sectorId: 'chips',
    investor: 'Display maker, South Korea',
    stage: 'Signed',
    blocker: 'Water supply not confirmed',
    daysStuck: 41,
    owner: 'the water utility',
  },
  {
    id: 'pumped-storage-builder-austria',
    sectorId: 'energy',
    investor: 'Pumped storage builder, Austria',
    stage: 'Converted',
    blocker: 'Environmental query unanswered',
    daysStuck: 33,
    owner: 'the environment regulator',
  },
  {
    id: 'cold-chain-operator-norway',
    sectorId: 'ports',
    investor: 'Cold-chain operator, Norway',
    stage: 'Converted',
    blocker: 'Road to the site not approved',
    daysStuck: 26,
    owner: 'the city council',
  },
  {
    id: 'fruit-processor-netherlands',
    sectorId: 'food',
    investor: 'Fruit processor, Netherlands',
    stage: 'Signed',
    blocker: 'Waiting for a second site visit',
    daysStuck: 12,
    owner: 'your deal team',
  },
]
