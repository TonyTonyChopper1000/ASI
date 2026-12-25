/** Countdown on the visitor's own calendar. */
export function davosCountdown(opens: string, now: Date): string {
  const [y, m, d] = opens.split('-').map(Number)
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((Date.UTC(y, m - 1, d) - today) / 864e5)
  if (days > 1) return `${days} days to Davos`
  if (days === 1) return 'Davos opens tomorrow'
  if (days > -5) return 'Davos is on now'
  return 'The work after Davos has begun'
}
