import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { ask, useSectors } from '@/data'
import { bestInvestor, findInvestor } from '@/domain/investor'
import type { Topic } from '@/domain/types'
import { command } from '@/domain/understand'
import { canListen, listen, speak, type Deaf } from './voice'

/** What Friday is doing. */
export type Phase = 'asleep' | 'speaking' | 'listening' | 'thinking' | 'ready'

const GREETING = 'Hi, I’m Friday. What would you like to know?'
/** Long enough to see Friday turn the question over. */
const THINKING_MS = 2200

const DEAF: Record<Deaf, string> = {
  blocked: 'I can’t use the microphone here. Type your question, or pick one.',
  silent: 'I didn’t hear anything. Tap me to try again, or pick a question.',
  failed: 'I lost the connection while listening. Tap me to try again, or type.',
}

interface Friday extends Topic {
  phase: Phase
  /** Friday's words, and how many have been said. */
  line: string
  said: number
  /** The person's words. */
  heard: string
  sound: boolean
  signalId: string | null
  /** Chosen points of the graph: none, one, or two to join. */
  nodeIds: string[]
  approved: string[]
  /** Grows with each word said or heard. The orb moves with it. */
  beat: number
  wake: () => void
  listen: () => void
  ask: (question: string) => void
  /** Leaves the report and listens again. */
  again: () => void
  sleep: () => void
  hush: () => void
  toggleSound: () => void
  setSector: (id: string | null) => void
  setInvestor: (id: string) => void
  openSignal: (id: string) => void
  openNodes: (ids: string[]) => void
  toggleApproved: (id: string) => void
}

/** Stops whatever is being said, heard or thought. Only one of them runs at a time. */
let cancel = () => {}
const run = (start: () => () => void) => {
  cancel()
  cancel = () => {}
  cancel = start()
}
const quiet = () => run(() => () => {})

export const goTo = (view: string) => {
  if (location.hash.slice(1) !== view) location.hash = view
}

export const useFriday = create<Friday>()(
  persist(
    (set, get) => {
      const say = (line: string, then: () => void) => {
        set({ phase: 'speaking', line, said: 0 })
        run(() =>
          speak(
            line,
            get().sound,
            (said) => set((s) => ({ said, beat: s.beat + 1 })),
            () => {
              set({ phase: 'ready' })
              then()
            },
          ),
        )
      }
      return {
        phase: 'asleep',
        line: '',
        said: 0,
        heard: '',
        sound: true,
        sectorId: null,
        investorId: null,
        signalId: null,
        nodeIds: [],
        approved: [],
        beat: 0,
        wake: () => say(GREETING, () => canListen && get().listen()),
        listen: () => {
          set({ phase: 'listening', heard: '', line: 'I’m listening', said: 9 })
          run(() =>
            listen(
              (heard) => set((s) => ({ heard, beat: s.beat + 1 })),
              (heard) => get().ask(heard),
              (why) => set({ phase: 'ready', line: DEAF[why], said: 99 }),
            ),
          )
        },
        ask: (question) => {
          const order = command(question)
          if (order === 'sleep') return get().sleep()
          if (order === 'home') return get().again()
          let stale = false
          run(() => () => void (stale = true))
          goTo('')
          set({ phase: 'thinking', heard: question, line: '' })
          const { sectorId, investorId } = get()
          Promise.all([ask(question, { sectorId, investorId }), new Promise((done) => setTimeout(done, THINKING_MS))]).then(
            ([answer]) => {
              if (stale) return
              if (answer.report) {
                set({ sectorId: answer.sectorId, investorId: answer.investorId, signalId: null, nodeIds: answer.nodeIds ?? [] })
                goTo(answer.report)
              }
              say(answer.say, () => {})
            },
            () => !stale && set({ phase: 'ready', line: 'I could not reach the intelligence service. Please ask again.', said: 99 }),
          )
        },
        again: () => {
          goTo('')
          if (canListen) get().listen()
          else {
            quiet()
            set({ phase: 'ready', line: 'What else would you like to know?', said: 99, heard: '' })
          }
        },
        sleep: () => {
          quiet()
          goTo('')
          set({ phase: 'asleep', line: '', heard: '', sectorId: null, investorId: null })
        },
        hush: () => {
          quiet()
          set((s) => ({ phase: s.phase === 'asleep' ? 'asleep' : 'ready', said: 99 }))
        },
        toggleSound: () => {
          if (get().sound && get().phase === 'speaking') get().hush()
          set((s) => ({ sound: !s.sound }))
        },
        setSector: (sectorId) => set({ sectorId, investorId: null, signalId: null }),
        setInvestor: (investorId) => set({ investorId }),
        openSignal: (signalId) => set({ signalId }),
        openNodes: (nodeIds) => set({ nodeIds }),
        toggleApproved: (id) => set((s) => ({ approved: s.approved.includes(id) ? s.approved.filter((x) => x !== id) : [...s.approved, id] })),
      }
    },
    { name: 'asi-friday', partialize: ({ sound }) => ({ sound }) },
  ),
)

/** The investor under discussion, or the strongest one. */
export function useInvestor() {
  const sectors = useSectors()
  const { sectorId, investorId } = useFriday()
  return (investorId && findInvestor(sectors, investorId)) || bestInvestor(sectors, sectorId)
}
