import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ModeContext } from './modeStore'
import type { Mode } from './modeStore'

const STORAGE_KEY = 'poc-hub-mode'

function readSavedMode(): Mode {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'engineer' ? 'engineer' : 'learning'
  } catch {
    return 'learning' // storage blocked (private window etc.)
  }
}

export function ModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>(readSavedMode)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, mode)
    } catch {
      /* storage unavailable: mode still works for this visit */
    }
  }, [mode])

  return <ModeContext.Provider value={{ mode, setMode }}>{children}</ModeContext.Provider>
}
