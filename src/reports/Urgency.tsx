import type { Urgency as Level } from '@/domain/types'
import { RINGS } from './layout'

export const Urgency = ({ level }: { level: Level }) => <span className={`urgency ${level}`}>{RINGS.find((r) => r.urgency === level)?.name}</span>
