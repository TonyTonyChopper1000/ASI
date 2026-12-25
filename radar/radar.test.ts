import { expect, it, vi } from 'vitest'
import { sectors } from '@/data/sample/sectors'
import { classify, type Client, type Finding } from './classify'
import { deflateRawSync } from 'node:zlib'
import { fileTimes, parseArticles, unique, unzip, type Article } from './gdelt'
import { QUERIES } from './queries'
import { LIMIT, select, toSignals } from './select'

const article = (n: number, title: string): Article => ({ title, url: `https://news.example/${n}`, outlet: 'news.example', seenAt: `2026-12-${10 + n}T00:00:00Z` })
const finding = (f: Partial<Finding>): Finding => ({ article: 1, company: 'Acme', sectorId: 'chips', urgency: 'now', what: 'Seeks a site', move: 'Call', links: [], ...f })
const articles = [article(1, 'Acme seeks India chip site'), article(2, 'Beta Corp. plans plant')]
const ids = sectors.map((s) => s.id)

it('has a search for every sector', () => expect(Object.keys(QUERIES).sort()).toEqual([...ids].sort()))

const row = (title: string, url = 'https://a.example/1') => ['20261224101500-1', '20261224101500', '1', 'a.example', url, '', `<PAGE_TITLE>${title}</PAGE_TITLE>`].join('\t')

it('keeps headlines that name a sector, a move and what it is about', () => {
  const text = [
    row('Acme &amp; Co to build chip&#x2013;packaging plant in Chile'),
    row('Acme chip prices rise'),
    row('Acme to build a hotel campus'),
    row('Chip packaging plant market size to reach $9 billion as Acme plans'),
    row('Acme to build chip plant', 'javascript:alert(1)'),
  ].join('\n')
  expect(parseArticles(text)).toEqual([{ title: 'Acme & Co to build chip–packaging plant in Chile', url: 'https://a.example/1', outlet: 'a.example', seenAt: '2026-12-24T10:15:00Z' }])
})

it('keeps one copy of a story printed by many sites', () =>
  expect(unique([article(1, 'Acme, Inc. plans plant'), article(2, 'Acme Inc plans plant')]).map((a) => a.url)).toEqual(['https://news.example/1']))

it('lists a quarter-hour file for every step of the week', () => {
  const times = fileTimes(new Date('2026-12-24T10:20:00Z'))
  expect(times).toHaveLength(672)
  expect(times.slice(0, 2)).toEqual(['20261224094500', '20261224093000'])
})

it('reads the file inside a zip and refuses anything else', async () => {
  const data = deflateRawSync('hello')
  const local = Buffer.alloc(30)
  local.writeUInt16LE(3, 26)
  const entry = Buffer.alloc(46)
  entry.writeUInt32LE(data.length, 20)
  const end = Buffer.alloc(22)
  end.write('PK\x05\x06', 'latin1')
  end.writeUInt32LE(33 + data.length, 16)
  await expect(unzip(Buffer.concat([local, Buffer.from('abc'), data, entry, end]))).resolves.toBe('hello')
  await expect(unzip(Buffer.from('Not found'))).rejects.toThrow('Not a zip')
})

it('drops findings that the headline does not support', () => {
  const kept = toSignals([finding({}), finding({ company: 'Gamma' }), finding({ article: 9 }), finding({ sectorId: 'none' }), finding({ article: 2, company: 'Beta Corp' })], articles, ids)
  expect(kept.map((s) => s.company)).toEqual(['Acme', 'Beta Corp'])
  const [linked] = toSignals([finding({ links: [{ says: 'seeks a site in', kind: 'place', name: 'India', country: null }, { says: 'works with', kind: 'organisation', name: 'Gamma', country: null }] })], articles, ids)
  expect(linked.links).toEqual([{ says: 'seeks a site in', kind: 'place', name: 'India' }])
  expect(kept[0]).toMatchObject({ url: articles[0].url, source: 'news.example', seenAt: articles[0].seenAt })
})

it('puts urgent and new first, once per company, without crowding', () => {
  const many = Array.from({ length: 9 }, (_, i) => article(i, `Firm${i} moves`))
  const all = toSignals(many.map((_, i) => finding({ article: i + 1, company: `Firm${i}`, urgency: i < 2 ? 'watch' : 'now' })), many, ids)
  expect(select([...all, ...all]).map((s) => s.company)).toEqual(['Firm8', 'Firm7', 'Firm1', 'Firm0'])
  expect(LIMIT.now).toBe(2)
})

it('refuses an answer that was cut off or declined', async () => {
  const client = (stop_reason: string, parsed_output: unknown) => ({ beta: { messages: { parse: vi.fn().mockResolvedValue({ stop_reason, parsed_output }) } } }) as unknown as Client
  await expect(classify(articles, sectors, client('refusal', null))).rejects.toThrow('refusal')
  await expect(classify(articles, sectors, client('end_turn', { signals: [finding({})] }))).resolves.toHaveLength(1)
})
