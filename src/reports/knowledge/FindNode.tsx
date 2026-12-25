import { useId, useState } from 'react'
import { useGraph } from '@/data'
import { useFriday } from '@/friday/store'

interface Props {
  label: string
  /** Point to join the found one to. */
  from?: string
}

/** Finds a point by name. Also the way in for anyone who cannot use the drawing. */
export function FindNode({ label = 'Find a company, place, rule or person', from }: Partial<Props>) {
  const { nodes } = useGraph()
  const openNodes = useFriday((s) => s.openNodes)
  const [text, setText] = useState('')
  const id = useId()
  const choose = (value: string) => {
    const typed = value.trim().toLowerCase()
    return nodes.find((n) => n.id !== from && (n.name.toLowerCase() === typed || n.aka?.toLowerCase() === typed))
  }
  const open = (value: string, exact: boolean) => {
    const typed = value.trim().toLowerCase()
    const found = choose(value) ?? (exact || !typed ? undefined : nodes.find((n) => n.id !== from && n.name.toLowerCase().includes(typed)))
    if (!found) return false
    openNodes(from ? [from, found.id] : [found.id])
    setText('')
    return true
  }
  return (
    <form className="find" onSubmit={(e) => { e.preventDefault(); open(text, false) }}>
      <input
        aria-label={label} placeholder={label} list={id} value={text} autoComplete="off"
        onChange={(e) => {
          // Picking from the list fills in the whole name at once. Typing it takes many steps.
          const picked = !('inputType' in e.nativeEvent) || (e.nativeEvent as InputEvent).inputType === 'insertReplacementText'
          if (!picked || !open(e.target.value, true)) setText(e.target.value)
        }}
      />
      <datalist id={id}>{nodes.filter((n) => n.id !== from).map((n) => <option key={n.id} value={n.name} />)}</datalist>
    </form>
  )
}
