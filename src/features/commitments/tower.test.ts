import { expect, it } from 'vitest'
import { publicFigures } from '@/data/sample/figures'
import { towerScene } from './tower'

it('lights grounded projects in proportion and labels every stage', () => {
  const { lit, labels } = towerScene(publicFigures)
  expect(lit).toHaveLength(27)
  expect(labels.map((l) => l.text)).toEqual(['303 grounded', '223 converted', '188 only signed'])
})
