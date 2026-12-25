import { COMMON } from './queries.ts'

export interface Article {
  title: string
  url: string
  /** Site that published it. */
  outlet: string
  /** ISO time the article was found. */
  seenAt: string
}

export const DAYS = 14

export function searchUrl(terms: string) {
  const params = new URLSearchParams({ query: `${terms} ${COMMON}`, mode: 'artlist', format: 'json', timespan: `${DAYS}d`, maxrecords: '50', sort: 'hybridrel' })
  return `https://api.gdeltproject.org/api/v2/doc/doc?${params}`
}

/** GDELT reports errors as plain text with status 200, so anything that is not JSON is a failure. */
export function parseArticles(body: string): Article[] {
  let data: { articles?: { title?: string; url?: string; domain?: string; seendate?: string }[] }
  try {
    data = JSON.parse(body)
  } catch {
    throw new Error(`GDELT said: ${body.trim().slice(0, 160)}`)
  }
  const seen = new Set<string>()
  return (data.articles ?? []).flatMap(({ title, url, domain, seendate }) => {
    const date = seendate?.match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/)
    if (!title || !domain || !date || !/^https?:\/\//.test(url ?? '')) return []
    // GDELT puts spaces around punctuation.
    const clean = title.replace(/\s+([.,:;?!%)])/g, '$1').replace(/\s+/g, ' ').trim()
    const key = clean.toLowerCase()
    if (seen.has(key)) return []
    seen.add(key)
    const [, y, mo, d, h, mi, s] = date
    return [{ title: clean, url: url!, outlet: domain, seenAt: `${y}-${mo}-${d}T${h}:${mi}:${s}Z` }]
  })
}

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/** GDELT allows one request every five seconds. */
export async function findArticles(terms: string, pause = 6000): Promise<Article[]> {
  for (let attempt = 1; ; attempt++) {
    await wait(pause * attempt)
    try {
      const response = await fetch(searchUrl(terms), { signal: AbortSignal.timeout(30_000) })
      if (!response.ok) throw new Error(`GDELT answered ${response.status}`)
      return parseArticles(await response.text())
    } catch (error) {
      if (attempt === 3) throw error
    }
  }
}
