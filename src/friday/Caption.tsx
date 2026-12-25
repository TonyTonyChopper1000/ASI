/** The sentence as it is being said: spoken words are lit, the rest wait. */
export function Caption({ line, said }: { line: string; said: number }) {
  return (
    <>
      <span className="sr" aria-live="polite">{line}</span>
      <span aria-hidden="true">
        {line.split(/\s+/).map((word, i) => <span key={`${i}${word}`} className={i < said ? 'word on' : 'word'}>{word} </span>)}
      </span>
    </>
  )
}
