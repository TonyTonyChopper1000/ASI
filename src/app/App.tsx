import { Ceo } from '@/features/ceo/Ceo'
import { Closing } from '@/features/closing/Closing'
import { Commitments } from '@/features/commitments/Commitments'
import { Comparison } from '@/features/comparison/Comparison'
import { Hero } from '@/features/hero/Hero'
import { Investors } from '@/features/investors/Investors'
import { Leadership } from '@/features/leadership/Leadership'
import { Matchmaking } from '@/features/matchmaking/Matchmaking'
import { Meeting } from '@/features/meeting/Meeting'
import { Outcome } from '@/features/outcome/Outcome'
import { Radar } from '@/features/radar/Radar'
import { MugguProvider } from '@/muggu/MugguProvider'
import { Footer } from './Footer'
import { Header } from './Header'
import { useDeepLink } from './useDeepLink'

export function App() {
  useDeepLink()
  return (
    <MugguProvider>
      <Header />
      <main>
        <Hero />
        <Radar />
        <Investors />
        <Ceo />
        <Matchmaking />
        <Meeting />
        <Commitments />
        <Leadership />
        <Comparison />
        <Outcome />
        <Closing />
      </main>
      <Footer />
    </MugguProvider>
  )
}
