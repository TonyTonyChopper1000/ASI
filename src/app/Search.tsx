import { useState } from 'react'
import { useSectors } from '@/data'
import { investorLabel } from '@/domain/investor'
import { useWorkspace } from '@/shared/store'

/** Finds an investor by type, country, sector or site. */
export function Search() {
  const sectors = useSectors()
  const selectInvestor = useWorkspace((s) => s.selectInvestor)
  const [query, setQuery] = useState('')
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const found = words.length
    ? sectors
        .flatMap((sector) => sector.investors.map((investor) => ({ sector, investor })))
        .filter(({ sector, investor }) => words.every((w) => `${investorLabel(investor)} ${sector.name} ${sector.place}`.toLowerCase().includes(w)))
        .slice(0, 6)
    : []
  const open = ({ sector, investor }: (typeof found)[number]) => {
    selectInvestor(sector.id, investor.id)
    setQuery('')
    location.assign('#investors')
  }
  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        if (found[0]) open(found[0])
      }}
      onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
    >
      <input id="search" type="search" autoComplete="off" aria-label="Find an investor" placeholder="Find an investor" value={query} onChange={(e) => setQuery(e.target.value)} />
      {words.length > 0 && (
        <div className="results">
          {found.map((f) => <button key={f.investor.id} type="button" onClick={() => open(f)}><b>{investorLabel(f.investor)}</b>{f.sector.name}</button>)}
          {!found.length && <p>No investor matches. Try a country or a sector.</p>}
        </div>
      )}
    </form>
  )
}
