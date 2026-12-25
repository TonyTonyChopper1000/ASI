import { describe, expect, it } from 'vitest'
import { sampleSource } from '@/data/sampleSource'
import { sectors } from '@/data/sample/sectors'
import { QUESTIONS } from './questions'
import { command, understand } from './understand'

const nobody = { sectorId: null, investorId: null }

it.each(QUESTIONS)('opens the $report report for "$ask"', ({ ask, report }) => {
  expect(understand(ask, sectors)).toEqual({ report, ...nobody })
})

describe('understand', () => {
  it.each([
    ['which energy companies should we call first', 'investors', 'energy', null],
    ['what is the CEO of the vaccine maker worried about', 'ceo', 'pharma', 'vaccine-maker-belgium'],
    ['Prepare me for the meeting with the Chip packager', 'meeting', 'chips', 'chip-packager-taiwan'],
    ['show me the latest news in semiconductors', 'radar', 'chips', null],
    ['are any port projects delayed', 'mou', 'ports', null],
    ['what is the weather', null, null, null],
  ])('%s', (question, report, sectorId, investorId) => expect(understand(question, sectors)).toEqual({ report, sectorId, investorId }))
})

it('hears when it is being spoken to rather than asked', () => {
  expect(command('Okay Friday, go back')).toBe('home')
  expect(command('Thank you, Friday.')).toBe('sleep')
  expect(command('Which projects are stuck?')).toBeNull()
})

describe('ask', () => {
  it('keeps talking about the same investor', async () => {
    const first = await sampleSource.ask('What does the chip packager want?', nobody)
    const next = await sampleSource.ask('Prepare me for the meeting', first)
    expect(next).toMatchObject({ report: 'meeting', investorId: 'chip-packager-taiwan' })
    expect(next.say).toContain('the chip packager from Taiwan')
  })
  it('ranks by fit, whoever was discussed before', async () => {
    const answer = await sampleSource.ask('Which investors should we meet first?', { sectorId: null, investorId: 'seafood-brand-japan' })
    expect(answer.say).toMatch(/^Meet the cloud operator from the United States first/)
  })
  it('says so when it does not know', async () => {
    expect(await sampleSource.ask('What is the weather?', nobody)).toMatchObject({ report: null, say: expect.stringContaining('cannot answer') })
  })
  it('answers every question in every sector without gaps', async () => {
    for (const { ask } of QUESTIONS) for (const s of sectors) expect((await sampleSource.ask(ask, { sectorId: s.id, investorId: null })).say).not.toMatch(/undefined|null|\.\.| {2}/)
  })
})
