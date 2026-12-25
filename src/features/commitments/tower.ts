import type { PublicFigures } from '@/domain/types'
import type { Label } from '@/muggu/engine'
import { DOTS, TOWER_TIERS } from '@/muggu/forms'

/** Shares the tower's dots between the three stages in true proportion, from the base up. */
export function towerScene(f: PublicFigures): { lit: number[]; labels: Label[] } {
  const grounded = Math.round((f.grounded / f.proposals) * DOTS)
  const converted = Math.round((f.converted / f.proposals) * DOTS)
  /* the dot at the right-hand end of the tier that holds the middle of a stage */
  const tierEnd = (from: number, to: number) => {
    const middle = (from + to) / 2
    let end = -1
    for (const count of TOWER_TIERS) if ((end += count) >= middle) break
    return Math.min(end, DOTS - 1)
  }
  return {
    lit: Array.from({ length: grounded }, (_, i) => i),
    labels: [
      { dot: TOWER_TIERS[0] >> 1, text: `${f.grounded} grounded`, at: 'below' },
      { dot: tierEnd(grounded, converted), text: `${f.converted - f.grounded} converted`, at: 'right' },
      { dot: tierEnd(converted, DOTS), text: `${f.proposals - f.converted} only signed`, at: 'right' },
    ],
  }
}
