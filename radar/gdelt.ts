import { promisify } from 'node:util'
import { inflateRaw } from 'node:zlib'
import { MOVE, NOISE, QUERIES, THING } from './queries.ts'

export interface Article {
  title: string
  url: string
  /** Site that published it. */
  outlet: string
  /** ISO time the article was found. */
  seenAt: string
}

export const DAYS = 7
const STEP = 15 * 60_000
const FILES = 'https://storage.googleapis.com/data.gdeltproject.org/gdeltv2'
const inflate = promisify(inflateRaw)

/** GDELT publishes everything it read in the last quarter of an hour as one file. Newest first. */
export function fileTimes(now: Date, days = DAYS): string[] {
  // The newest files may still be on their way.
  const last = Math.floor(now.getTime() / STEP) * STEP - 2 * STEP
  return Array.from({ length: (days * 86_400_000) / STEP }, (_, i) => new Date(last - i * STEP).toISOString().replace(/\D/g, '').slice(0, 14))
}

/** Reads the only file inside a zip. */
export async function unzip(zip: Buffer): Promise<string> {
  const end = zip.lastIndexOf('PK\x05\x06', undefined, 'latin1')
  if (end < 0) throw new Error('Not a zip file')
  const entry = zip.readUInt32LE(end + 16)
  const size = zip.readUInt32LE(entry + 20)
  const at = zip.readUInt32LE(entry + 42)
  const start = at + 30 + zip.readUInt16LE(at + 26) + zip.readUInt16LE(at + 28)
  return (await inflate(zip.subarray(start, start + size))).toString('utf8')
}

const NAMED: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }
const decode = (text: string) =>
  text.replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(\w+));/gi, (whole, hex, dec, name) => {
    const code = hex ? parseInt(hex, 16) : dec ? Number(dec) : 0
    return name ? (NAMED[name.toLowerCase()] ?? whole) : code > 31 && code <= 0x10ffff ? String.fromCodePoint(code) : ' '
  })

/** Keeps headlines that name one of our sectors and report a move, from anywhere in the world. */
export function parseArticles(text: string): Article[] {
  return text.split('\n').flatMap((line) => {
    if (!line.includes('<PAGE_TITLE>')) return []
    const cells = line.split('\t')
    const [, stamp, , outlet, url] = cells
    const date = stamp?.match(/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/)
    const title = decode(line.match(/<PAGE_TITLE>(.*?)<\/PAGE_TITLE>/)?.[1] ?? '').replace(/\s+/g, ' ').trim()
    if (!date || !outlet || !/^https?:\/\//.test(url ?? '') || !MOVE.test(title) || !THING.test(title) || NOISE.test(title) || !Object.values(QUERIES).some((q) => q.test(title))) return []
    const [, y, mo, d, h, mi, s] = date
    return [{ title, url, outlet, seenAt: `${y}-${mo}-${d}T${h}:${mi}:${s}Z` }]
  })
}

/** The same story is often printed by many sites. The first one found stays. */
export function unique(articles: Article[]): Article[] {
  const seen = new Set<string>()
  return articles.filter(({ title }) => {
    const key = title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').slice(0, 50)
    return !seen.has(key) && !!seen.add(key)
  })
}

async function readFile(time: string): Promise<Article[] | null> {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(`${FILES}/${time}.gkg.csv.zip`, { signal: AbortSignal.timeout(60_000) })
      if (response.status === 404) return null
      if (!response.ok) throw new Error(`GDELT answered ${response.status}`)
      return parseArticles(await unzip(Buffer.from(await response.arrayBuffer())))
    } catch (error) {
      if (attempt === 3) throw error
    }
  }
}

export async function findArticles(now = new Date()): Promise<Article[]> {
  const times = fileTimes(now)
  const found: Article[][] = times.map(() => [])
  let next = 0
  let missing = 0
  const worker = async () => {
    while (next < times.length) {
      const i = next++
      const articles = await readFile(times[i])
      if (articles) found[i] = articles
      else missing++
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker))
  // A few gaps are normal. Many mean the source is down or has moved.
  if (missing > times.length / 10) throw new Error(`${missing} of ${times.length} news files were missing.`)
  return unique(found.flat())
}
