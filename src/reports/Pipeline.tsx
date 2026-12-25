import { usePortfolio } from '@/data'

/** All proposals as one bar, split by how far they have come. */
export function Pipeline() {
  const f = usePortfolio()
  const stages = [
    { id: 'grounded', name: 'Being built', count: f.grounded, value: f.groundedValue },
    { id: 'converted', name: 'Approved, not yet started', count: f.converted - f.grounded, value: f.convertedValue - f.groundedValue },
    { id: 'signed', name: 'Signed, not yet approved', count: f.proposals - f.converted, value: f.promisedValue - f.convertedValue },
  ]
  return (
    <div className="pipeline">
      <p className="finding">${(f.promisedValue - f.groundedValue).toFixed(0)} billion is promised and still waiting to be built.</p>
      <div className="stages">
        {stages.map((s) => (
          <div key={s.id} className={s.id} style={{ flexGrow: s.count }}>
            <i />
            <b>{s.count}</b>
            <span>{s.name}</span>
            <span>${s.value.toFixed(0)} billion</span>
          </div>
        ))}
      </div>
    </div>
  )
}
