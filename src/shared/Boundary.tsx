import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { Component, Suspense, type ReactNode } from 'react'

interface CatchProps {
  onRetry: () => void
  children: ReactNode
}

class Catch extends Component<CatchProps, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  retry = () => {
    this.props.onRetry()
    this.setState({ failed: false })
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="panel notice" role="alert">
        <p>This part could not be loaded. The rest of the page still works.</p>
        <button type="button" className="btn" onClick={this.retry}>Try again</button>
      </div>
    )
  }
}

/** Keeps a slow or failed module from taking the page down with it. */
export function Boundary({ children }: { children: ReactNode }) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <Catch onRetry={reset}>
          <Suspense fallback={<div className="panel notice" role="status">Loading</div>}>{children}</Suspense>
        </Catch>
      )}
    </QueryErrorResetBoundary>
  )
}
