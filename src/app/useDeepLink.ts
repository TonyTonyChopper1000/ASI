import { useEffect } from 'react'

const SETTLE_MS = 3000

/**
 * Opens the page at #chapter. Modules and fonts arrive after the first paint and push the chapter down,
 * so its place is held until the layout settles or the visitor takes over.
 */
export function useDeepLink() {
  useEffect(() => {
    const target = location.hash && document.getElementById(location.hash.slice(1))
    if (!target) return
    const observer = new ResizeObserver(() => target.scrollIntoView({ behavior: 'instant' }))
    const stop = new AbortController()
    const release = () => {
      observer.disconnect()
      clearTimeout(timer)
      stop.abort()
    }
    const timer = setTimeout(release, SETTLE_MS)
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(event, release, { signal: stop.signal, passive: true })
    observer.observe(document.body)
    return release
  }, [])
}
