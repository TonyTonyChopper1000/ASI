import { useEffect } from 'react'
import { Boundary } from '@/shared/Boundary'
import { Footer } from './Footer'
import { Search } from './Search'
import { useView, VIEWS } from './views'

export function App() {
  const { id, View } = useView()
  useEffect(() => {
    scrollTo(0, 0)
  }, [id])
  return (
    <div className="shell">
      <header>
        <a href="#overview" className="brand" aria-label="ASI, overview"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" /><circle cx="16" cy="16" r="9" /><circle cx="16" cy="16" r="3.6" /></svg><b>ASI</b><span>Investment intelligence</span></a>
        <nav aria-label="Main">{VIEWS.map((v) => <a key={v.id} href={`#${v.id}`} aria-current={v.id === id ? 'page' : undefined}>{v.name}</a>)}</nav>
        <Boundary><Search /></Boundary>
      </header>
      <main><Boundary key={id}><View /></Boundary></main>
      <Footer />
    </div>
  )
}
