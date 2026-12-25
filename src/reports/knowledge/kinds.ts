import type { NodeKind } from '@/domain/types'

/** How each kind of thing looks. The drawing carries the meaning as well as the colour. Icons sit in a 24 by 24 box. */
export const KINDS: Record<NodeKind, { label: string; one: string; color: string; icon: string }> = {
  organisation: { label: 'Organisations', one: 'Organisation', color: '#5b84ff', icon: 'M5 20V4h9v16M14 9h5v11M3 20h18M8 8h3M8 12h3M8 16h3' },
  place: { label: 'Places', one: 'Place', color: '#1fb58f', icon: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4' },
  sector: { label: 'Sectors', one: 'Sector', color: '#d6dcff', icon: 'M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M12 9.5V4M14.2 13.3l4.8 2.8M9.8 13.3L5 16.1' },
  document: { label: 'Documents', one: 'Document', color: '#a56bff', icon: 'M6 3h8l4 4v14H6zM9 12h6M9 16h6' },
  rule: { label: 'Rules', one: 'Rule', color: '#c98a12', icon: 'M12 3l7.5 3v5.5c0 4.5-3 7.8-7.5 9.5-4.5-1.7-7.5-5-7.5-9.5V6zM9 12l2.2 2.2L15.2 10' },
  person: { label: 'People', one: 'Person', color: '#e0559b', icon: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4.5 21c0-4.5 3.4-7 7.5-7s7.5 2.5 7.5 7' },
  decision: { label: 'Decisions', one: 'Decision', color: '#7a9c2e', icon: 'M12 3l9 9-9 9-9-9zM8.7 12l2.3 2.3 4.3-4.3' },
  risk: { label: 'Risks', one: 'Risk', color: '#e5533d', icon: 'M12 4l9 16H3zM12 10v4.5M12 17.4v.1' },
}
export const KIND_IDS = Object.keys(KINDS) as NodeKind[]
