import type { SignalFeed } from '@/domain/types'

/** The file `npm run radar` writes, or null when it has never been run. Any other failure is thrown, so old or sample data never stands in for it unnoticed. */
export async function liveSignals(): Promise<SignalFeed | null> {
  const response = await fetch('./data/signals.json', { cache: 'no-cache' })
  // Some hosts answer a missing file with the page itself.
  if (response.status === 404 || response.headers.get('content-type')?.includes('text/html')) return null
  if (!response.ok) throw new Error(`The radar feed answered ${response.status}`)
  const feed: SignalFeed = await response.json()
  if (!Array.isArray(feed.signals)) throw new Error('The radar feed is not readable')
  return feed
}
