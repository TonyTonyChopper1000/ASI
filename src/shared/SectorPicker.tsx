import { useSectors } from '@/data'

interface Props {
  id: string
  label: string
  value: string | null
  onChange: (id: string | null) => void
  allowAll?: boolean
}

export function SectorPicker({ id, label, value, onChange, allowAll = false }: Props) {
  const sectors = useSectors()
  return (
    <label className="picker" htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}>
        {allowAll && <option value="">All sectors</option>}
        {sectors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </label>
  )
}
