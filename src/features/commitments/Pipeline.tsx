import { usePublicFigures } from '@/data'
import './commitments.css'

/** All proposals as one bar, split by how far they have come. */
export function Pipeline() {
  const f = usePublicFigures()
  const stages = [
    { id: 'grounded', name: 'Grounded', count: f.grounded, value: f.groundedValue },
    { id: 'converted', name: 'Converted, not yet grounded', count: f.converted - f.grounded, value: f.convertedValue - f.groundedValue },
    { id: 'signed', name: 'Signed, not yet converted', count: f.proposals - f.converted, value: f.promisedValue - f.convertedValue },
  ]
  return (
    <div className="pipeline">
      <p className="finding">₹{(f.promisedValue - f.groundedValue).toFixed(1)} lakh crore is promised and still waiting to be built.</p>
      <div className="stages">
        {stages.map((s) => (
          <div key={s.id} className={s.id} style={{ flexGrow: s.count }}>
            <i />
            <b>{s.count}</b>
            <span>{s.name}</span>
            <span>₹{s.value.toFixed(1)} lakh crore</span>
          </div>
        ))}
      </div>
    </div>
  )
}
