import { useState } from 'react'
import { useFriday } from './store'
import { canListen } from './voice'

/** Typing is always possible, because microphones are not. */
export function AskBox() {
  const { ask, again, hush, phase, sound, toggleSound } = useFriday()
  const [text, setText] = useState('')
  const listening = phase === 'listening'
  return (
    <form
      className="ask"
      onSubmit={(e) => {
        e.preventDefault()
        if (!text.trim()) return
        ask(text.trim())
        setText('')
      }}
    >
      <input id="ask" type="text" autoComplete="off" enterKeyHint="send" aria-label="Ask Friday" placeholder="Ask Friday" value={text} disabled={phase === 'thinking'} onChange={(e) => setText(e.target.value)} />
      {text.trim() ? (
        <button type="submit" className="icon" aria-label="Send question"><svg viewBox="0 0 24 24"><path d="M12 20V5M5.5 11.5 12 5l6.5 6.5" /></svg></button>
      ) : (
        canListen && (
          <button type="button" className={listening ? 'icon on' : 'icon'} aria-label={listening ? 'Stop listening' : 'Speak'} disabled={phase === 'thinking'} onClick={listening ? hush : again}>
            <svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" /></svg>
          </button>
        )
      )}
      <button type="button" className="icon" aria-pressed={!sound} aria-label={sound ? 'Mute Friday' : 'Unmute Friday'} onClick={toggleSound}>
        <svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />{sound ? <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" /> : <path d="m16 9.5 5 5m0-5-5 5" />}</svg>
      </button>
    </form>
  )
}
