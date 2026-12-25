/**
 * Collects a week of news, has Claude pick the investment signals, and writes the file the app reads.
 *   node radar/update.ts                  collect, pick, write
 *   node radar/update.ts --collect        only collect, into radar/.cache/articles.json
 *   node radar/update.ts --picks <file>   write from picks already made for the collected articles, without the API
 */
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import Anthropic from '@anthropic-ai/sdk'
import { sectors } from '../src/data/sample/sectors.ts'
import type { SignalFeed } from '../src/domain/types.ts'
import { classify, Findings } from './classify.ts'
import { findArticles, type Article } from './gdelt.ts'
import { select, toSignals } from './select.ts'

interface Collected {
  at: string
  articles: Article[]
}

const CACHE = new URL('.cache/articles.json', import.meta.url)
const FEED = new URL('../public/data/signals.json', import.meta.url)
const { collect, picks } = parseArgs({ options: { collect: { type: 'boolean' }, picks: { type: 'string' } } }).values

/** Writes beside the file first, so a crash never leaves half of one. */
async function save(file: URL, data: unknown) {
  await mkdir(new URL('.', file), { recursive: true })
  const draft = new URL(`${file.href}.tmp`)
  await writeFile(draft, JSON.stringify(data, null, 2) + '\n')
  await rename(draft, file)
}

async function gather(): Promise<Collected> {
  console.log('Reading a week of news. This takes a minute or more.')
  const collected = { at: new Date().toISOString(), articles: await findArticles() }
  if (!collected.articles.length) throw new Error('No articles found, so the last radar was kept.')
  await save(CACHE, collected)
  console.log(`${collected.articles.length} headlines to choose from`)
  return collected
}

const { at, articles }: Collected = picks ? JSON.parse(await readFile(CACHE, 'utf8')) : await gather()
if (!collect) {
  const findings = picks ? Findings.parse(JSON.parse(await readFile(picks, 'utf8'))).signals : await classify(articles, sectors, new Anthropic())
  const signals = select(toSignals(findings, articles, sectors.map((s) => s.id)))
  if (!signals.length) throw new Error('No signals found, so the last radar was kept.')
  const feed: SignalFeed = { updatedAt: at, signals }
  await save(FEED, feed)
  console.log(`${signals.length} signals on the radar`)
}
