import type { StalledCommitment } from '@/domain/types'

/** Sample. */
export const stalledCommitments: StalledCommitment[] = [
  {
    id: 'display-maker-south-korea',
    sectorId: 'chips',
    investor: 'Display maker, South Korea',
    stage: 'Signed',
    blocker: 'Water allocation not issued',
    daysStuck: 41,
    owner: 'Water Resources',
  },
  {
    id: 'pumped-storage-builder-austria',
    sectorId: 'energy',
    investor: 'Pumped storage builder, Austria',
    stage: 'Converted',
    blocker: 'Forest clearance query unanswered',
    daysStuck: 33,
    owner: 'Energy',
  },
  {
    id: 'cold-chain-operator-norway',
    sectorId: 'ports',
    investor: 'Cold-chain operator, Norway',
    stage: 'Converted',
    blocker: 'Road to the site not sanctioned',
    daysStuck: 26,
    owner: 'Roads and Buildings',
  },
  {
    id: 'fruit-processor-netherlands',
    sectorId: 'food',
    investor: 'Fruit processor, Netherlands',
    stage: 'Signed',
    blocker: 'Waiting for a second site visit',
    daysStuck: 12,
    owner: 'Industries',
  },
]
