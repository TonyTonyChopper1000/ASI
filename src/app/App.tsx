import { useEffect, useSyncExternalStore } from 'react'
import { Landing } from '@/friday/Landing'
import { Orb } from '@/friday/orb/Orb'
import { useFriday } from '@/friday/store'
import { warmUpVoices } from '@/friday/voice'
import { REPORTS } from '@/reports'
import { ReportScreen } from '@/reports/ReportScreen'
import type { ReportId } from '@/domain/types'

const subscribe = (notify: () => void) => {
  addEventListener('hashchange', notify)
  return () => removeEventListener('hashchange', notify)
}

/** The open report lives in the address, so the back button returns to Friday. */
function useReport(): ReportId | null {
  const hash = useSyncExternalStore(subscribe, () => location.hash.slice(1))
  return hash in REPORTS ? (hash as ReportId) : null
}

export function App() {
  const report = useReport()
  useEffect(warmUpVoices, [])
  useEffect(() => {
    if (report) return
    // Arrived by the back button rather than by asking.
    const { phase, line } = useFriday.getState()
    if (line && (phase === 'speaking' || phase === 'ready')) {
      useFriday.getState().hush()
      useFriday.setState({ line: 'What else would you like to know?', heard: '' })
    }
  }, [report])
  return (
    <>
      <Orb docked={Boolean(report)} />
      {report ? <ReportScreen report={report} /> : <Landing />}
    </>
  )
}
