import { createContext, useContext } from 'react'

export type Mode = 'learning' | 'engineer'

export interface ModeContextValue {
  mode: Mode
  setMode: (mode: Mode) => void
}

export const ModeContext = createContext<ModeContextValue | null>(null)

/** Read the current Learning / Engineer mode from any component. */
export function useMode() {
  const ctx = useContext(ModeContext)
  if (!ctx) throw new Error('useMode must be used inside ModeProvider')
  return ctx
}
