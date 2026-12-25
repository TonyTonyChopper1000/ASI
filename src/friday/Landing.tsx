import { QUESTIONS } from '@/domain/questions'
import { AskBox } from './AskBox'
import { Caption } from './Caption'
import { useFriday } from './store'

export function Landing() {
  const { phase, line, said, heard, ask } = useFriday()
  if (phase === 'asleep') {
    return (
      <main className="landing">
        <div className="speech"><h1>Know first. Move first.</h1><p>I’m Friday, investment intelligence for the world’s investors and innovators. Tap to begin.</p></div>
      </main>
    )
  }
  const hearing = phase === 'thinking' || (phase === 'listening' && heard)
  return (
    <main className={`landing awake ${phase}`}>
      <div className="speech">
        <h1 className={hearing ? 'theirs' : ''}>{hearing ? heard : <Caption line={line} said={said} />}</h1>
      </div>
      <ul className="questions" aria-label="Questions Friday can answer">
        {QUESTIONS.map((q) => (
          <li key={q.report}><button type="button" disabled={phase === 'thinking'} onClick={() => ask(q.ask)}><span>{q.name}</span>{q.ask}</button></li>
        ))}
      </ul>
      <AskBox />
    </main>
  )
}
