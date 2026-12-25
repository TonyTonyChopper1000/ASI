import { usePublicFigures } from '@/data'
import { davosCountdown } from '@/domain/davos'
import { useScene } from '@/muggu/context'
import { INVESTOR_SLOTS, SECTOR_SLOTS, investorDot } from '@/muggu/forms'
import { Boundary } from '@/shared/Boundary'
import { Chapter } from '@/shared/Chapter'
import { dotHandlers } from '@/shared/dots'
import { useSelection } from '@/shared/selection'
import { useMediaQuery } from '@/shared/useMediaQuery'

export function Hero() {
  return (
    <Chapter id="home" form="hero" ink="red" className="hero">
      <Boundary><Pitch /></Boundary>
    </Chapter>
  )
}

function Pitch() {
  const figures = usePublicFigures()
  const { sectors, select } = useSelection()
  const wide = useMediaQuery('(min-width: 861px)')
  const shown = sectors.slice(0, SECTOR_SLOTS)
  useScene('hero', {
    ...dotHandlers(sectors, select),
    followToRoot: true,
    /* the sixth investor of each sector is the tip of its petal */
    labels: shown.map((s, i) => ({ dot: investorDot(i, 5), text: wide ? s.name : s.shortName, at: i < 2 || i === 6 ? 'above' : 'below' })),
  })
  return (
    <>
      <h1>₹{figures.promisedValue} lakh crore has been promised to Andhra. Let’s build all of it.</h1>
      <p>Muggu is one investment engine for the Government of Andhra Pradesh. It finds the right investor, prepares the meeting, and follows every promise until there are jobs.</p>
      <p className="go"><a className="btn" href="#radar">Follow the thread</a> <strong>{davosCountdown(figures.davosOpens, new Date())}</strong></p>
      <p className="small">A muggu joins every dot with one unbroken line. So does this one: {SECTOR_SLOTS * INVESTOR_SLOTS} investor types, seven sectors, one state. Touch any dot.</p>
    </>
  )
}
