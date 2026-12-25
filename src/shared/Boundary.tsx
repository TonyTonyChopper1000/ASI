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
      <div className="notice" role="alert">
        <p>This part could not be loaded. Everything else still works.</p>
        <button type="button" className="button" onClick={this.retry}>Try again</button>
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
          <Suspense fallback={<div className="notice" role="status">Loading</div>}>{children}</Suspense>
        </Catch>
      )}
    </QueryErrorResetBoundary>
  )
}
