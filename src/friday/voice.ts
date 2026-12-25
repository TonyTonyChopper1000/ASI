/* The browser's own speech. Both halves are optional: where one is missing Friday works through text. */

interface RecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>
}
interface Recognition {
  lang: string
  interimResults: boolean
  onresult: ((e: RecognitionEvent) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  abort: () => void
}
type RecognitionClass = new () => Recognition

const Listener = (window as { SpeechRecognition?: RecognitionClass; webkitSpeechRecognition?: RecognitionClass }).SpeechRecognition ?? (window as { webkitSpeechRecognition?: RecognitionClass }).webkitSpeechRecognition

export const canListen = Boolean(Listener)

const WORD_MS = 330

function pickVoice() {
  const english = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'))
  const liked = [/en-IE/, /natural|neural|premium|enhanced/i, /google uk english female/i, /samantha|sonia|libby|serena|karen|heera|neerja/i]
  for (const pattern of liked) {
    const voice = english.find((v) => pattern.test(`${v.name} ${v.lang}`))
    if (voice) return voice
  }
  return english[0] ?? null
}

/** Says the text, reporting each word as it goes. Without sound it keeps the same pace, so captions still work. Returns a way to cut it short. */
export function speak(text: string, sound: boolean, onWord: (count: number) => void, onEnd: () => void): () => void {
  const total = text.split(/\s+/).length
  let count = 0
  let done = false
  let started = !sound
  const finish = () => {
    if (done) return
    done = true
    clearInterval(clock)
    clearTimeout(giveUp)
    onWord(total)
    onEnd()
  }
  const clock = setInterval(() => {
    if (!started) return
    if (count < total) onWord(++count)
    // The end event is not reliable everywhere, so time out well after the last word.
    else if (!audible || ++count > total * 1.6 + 8) finish()
  }, WORD_MS)

  let audible = false
  let giveUp: ReturnType<typeof setTimeout> | undefined
  if (sound && 'speechSynthesis' in window) {
    speechSynthesis.cancel()
    const line = new SpeechSynthesisUtterance(text)
    line.voice = pickVoice()
    line.lang = line.voice?.lang ?? 'en-GB'
    line.rate = 1.03
    line.onstart = () => {
      audible = started = true
    }
    line.onend = finish
    line.onerror = () => {
      audible = false
      started = true
    }
    giveUp = setTimeout(() => (started = true), 1200)
    speechSynthesis.speak(line)
  } else started = true

  return () => {
    done = true
    clearInterval(clock)
    clearTimeout(giveUp)
    if ('speechSynthesis' in window) speechSynthesis.cancel()
  }
}

/** Browsers load voices late. Asking early means the first greeting already has a good one. */
export const warmUpVoices = () => void ('speechSynthesis' in window && speechSynthesis.getVoices())

export type Deaf = 'blocked' | 'silent' | 'failed'

/** Listens for one question. Returns a way to stop. */
export function listen(onHearing: (text: string) => void, onHeard: (text: string) => void, onDeaf: (why: Deaf) => void): () => void {
  if (!Listener) {
    onDeaf('blocked')
    return () => {}
  }
  const ear = new Listener()
  let text = ''
  let closed = false
  let why: Deaf = 'silent'
  ear.lang = 'en-IN'
  ear.interimResults = true
  ear.onresult = ({ results }) => {
    if (closed) return
    text = Array.from(results, (r) => r[0].transcript).join(' ').trim()
    onHearing(text)
  }
  ear.onerror = ({ error }) => {
    why = error === 'not-allowed' || error === 'service-not-allowed' || error === 'audio-capture' ? 'blocked' : error === 'no-speech' ? 'silent' : 'failed'
  }
  ear.onend = () => {
    if (closed) return
    closed = true
    if (text) onHeard(text)
    else onDeaf(why)
  }
  try {
    ear.start()
  } catch {
    closed = true
    onDeaf('failed')
  }
  return () => {
    closed = true
    ear.abort()
  }
}
