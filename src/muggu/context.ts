import { createContext, useContext, useEffect } from 'react'
import type { MugguEngine, Scene } from './engine'
import type { FormKey } from './forms'

export const MugguContext = createContext<MugguEngine | null>(null)

export function useMuggu(): MugguEngine {
  const engine = useContext(MugguContext)
  if (!engine) throw new Error('useMuggu must be used inside <MugguProvider>')
  return engine
}

/** Tells the drawing what this module has to say. Runs after every render, which only replaces a small object. */
export function useScene(key: FormKey, scene: Scene) {
  const engine = useMuggu()
  useEffect(() => engine.setScene(key, scene))
}
