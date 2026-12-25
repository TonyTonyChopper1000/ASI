import { useStalledCommitments } from '@/data'

export function Stalled({ sectorId }: { sectorId: string | null }) {
  const rows = useStalledCommitments().filter((s) => !sectorId || s.sectorId === sectorId).sort((a, b) => b.daysStuck - a.daysStuck)
  if (!rows.length) return <p>Nothing is stalled in this sector.</p>
  return (
    <ul className="list">
      {rows.map((s) => (
        <li key={s.id}>
          <span><b>{s.investor}</b>{s.blocker}. With {s.owner}.</span>
          <span className="days"><b>{s.daysStuck}</b> days</span>
        </li>
      ))}
    </ul>
  )
}
