import { useStalledCommitments } from '@/data'

export function Stalled({ sectorId, limit }: { sectorId: string | null; limit?: number }) {
  const rows = useStalledCommitments().filter((s) => !sectorId || s.sectorId === sectorId).sort((a, b) => b.daysStuck - a.daysStuck).slice(0, limit)
  if (!rows.length) return <p>Nothing is stalled in this sector.</p>
  return (
    <ul className="list">
      {rows.map((s) => (
        <li key={s.id}>
          <span><b>{s.investor}</b>{s.blocker}. Waiting on {s.owner}.</span>
          <span className="days"><b>{s.daysStuck}</b> days</span>
        </li>
      ))}
    </ul>
  )
}
