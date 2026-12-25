import { useEffect, useState } from 'react'

const PHASES = [
  { href: '#radar', name: 'Before', chapters: ['radar', 'investors', 'ceo'] },
  { href: '#match', name: 'Davos', chapters: ['match', 'meeting'] },
  { href: '#tracker', name: 'After', chapters: ['tracker', 'map'] },
  { href: '#win', name: 'The win', chapters: ['win'] },
]

/** The section crossing the middle of the screen. */
function useCurrentSection() {
  const [id, setId] = useState('home')
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setId(e.target.id)), { rootMargin: '-50% 0px -50% 0px' })
    document.querySelectorAll('main > section').forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [])
  return id
}

export function Header() {
  const current = useCurrentSection()
  return (
    <header>
      <a href="#home" className="brand" aria-label="Muggu, back to the start"><b lang="te">ముగ్గు</b> <span>Muggu</span></a>
      <nav aria-label="Chapters">
        {PHASES.map((p) => <a key={p.name} href={p.href} aria-current={p.chapters.includes(current) ? 'true' : undefined}>{p.name}</a>)}
      </nav>
    </header>
  )
}
