/** Collects news, has Claude pick the investment signals, and writes the file the app reads. */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import Anthropic from '@anthropic-ai/sdk'
import { sectors } from '../src/data/sample/sectors.ts'
import type { SignalFeed } from '../src/domain/types.ts'
import { classify } from './classify.ts'
import { DAYS, findArticles, type Article } from './gdelt.ts'
import { QUERIES } from './queries.ts'
import { select, toSignals } from './select.ts'

const FILE = new URL('../public/data/signals.json', import.meta.url)
const client = new Anthropic()

const articles = new Map<string, Article>()
const failed: string[] = []
for (const { id, name } of sectors) {
  try {
    const found = await findArticles(QUERIES[id])
    found.forEach((a) => articles.set(a.url, a))
    console.log(`${name}: ${found.length} articles`)
  } catch (error) {
    failed.push(id)
    console.warn(`${name}: search failed. ${error instanceof Error ? error.message : error}`)
  }
}
if (!articles.size) throw new Error('No articles found, so the last radar was kept.')

const list = [...articles.values()]
const fresh = toSignals(await classify(list, sectors, client), list, sectors.map((s) => s.id))

// A sector whose search failed keeps its recent signals from the last run.
const previous: SignalFeed = await readFile(FILE, 'utf8').then(JSON.parse).catch((error) => {
  if (error.code === 'ENOENT') return { updatedAt: null, signals: [] }
  throw error
})
const oldest = new Date(Date.now() - DAYS * 86_400_000).toISOString()
const kept = previous.signals.filter((s) => failed.includes(s.sectorId) && (s.seenAt ?? '') > oldest)

const signals = select([...fresh, ...kept])
if (!signals.length) throw new Error('No signals found, so the last radar was kept.')
const feed: SignalFeed = { updatedAt: new Date().toISOString(), signals }
await mkdir(new URL('.', FILE), { recursive: true })
const draft = new URL('signals.json.tmp', FILE)
await writeFile(draft, JSON.stringify(feed, null, 2) + '\n')
await rename(draft, FILE)
console.log(`${signals.length} signals from ${list.length} articles${failed.length ? `. Not refreshed: ${failed.join(', ')}` : ''}`)
