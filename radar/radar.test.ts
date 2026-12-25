import { expect, it, vi } from 'vitest'
import { sectors } from '@/data/sample/sectors'
import { classify, type Client, type Finding } from './classify'
import { parseArticles, type Article } from './gdelt'
import { QUERIES } from './queries'
import { LIMIT, select, toSignals } from './select'

const article = (n: number, title: string): Article => ({ title, url: `https://news.example/${n}`, outlet: 'news.example', seenAt: `2026-12-${10 + n}T00:00:00Z` })
const finding = (f: Partial<Finding>): Finding => ({ article: 1, company: 'Acme', sectorId: 'chips', urgency: 'now', what: 'Seeks a site', move: 'Call', ...f })
const articles = [article(1, 'Acme seeks India chip site'), article(2, 'Beta Corp. plans plant')]
const ids = sectors.map((s) => s.id)

it('has a search for every sector', () => expect(Object.keys(QUERIES).sort()).toEqual([...ids].sort()))

it('reads articles, tidies titles and drops repeats and unsafe links', () => {
  const raw = (title: string, url: string) => ({ title, url, domain: 'a.example', seendate: '20261224T101500Z' })
  const body = JSON.stringify({ articles: [raw('Acme , Inc . grows', 'https://a.example/1'), raw('Acme, Inc. grows', 'https://a.example/2'), raw('Bad', 'javascript:alert(1)')] })
  expect(parseArticles(body)).toEqual([{ title: 'Acme, Inc. grows', url: 'https://a.example/1', outlet: 'a.example', seenAt: '2026-12-24T10:15:00Z' }])
  expect(parseArticles('{}')).toEqual([])
  expect(() => parseArticles('Please limit requests')).toThrow('Please limit requests')
})

it('drops findings that the headline does not support', () => {
  const kept = toSignals([finding({}), finding({ company: 'Gamma' }), finding({ article: 9 }), finding({ sectorId: 'none' }), finding({ article: 2, company: 'Beta Corp' })], articles, ids)
  expect(kept.map((s) => s.company)).toEqual(['Acme', 'Beta Corp'])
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
