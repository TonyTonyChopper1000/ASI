import { usePublicFigures } from '@/data'
import { Boundary } from '@/shared/Boundary'

export function Closing() {
  return (
    <section className="gold plain">
      <h2>A muggu begins with the first dot.</h2>
      <Boundary><Ask /></Boundary>
      <p><a className="btn" href="#home">See it again from the start</a></p>
    </section>
  )
}

function Ask() {
  const { proposals } = usePublicFigures()
  return <p>Start with two things the government already holds: the list of {proposals} proposals and the Davos meeting diary. Muggu draws the first thread from there.</p>
}
