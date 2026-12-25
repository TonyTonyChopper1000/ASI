import type { CSSProperties } from 'react'

interface Props {
  id: string
  min: number
  max: number
  value: number
  onChange: (value: number) => void
}

export function Slider({ id, min, max, value, onChange }: Props) {
  const filled = { '--filled': `${((value - min) / (max - min)) * 100}%` } as CSSProperties
  return <input type="range" id={id} min={min} max={max} value={value} style={filled} onChange={(e) => onChange(Number(e.target.value))} />
}
