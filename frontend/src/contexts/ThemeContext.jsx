/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { applyThemeDark, readThemeDark } from '../lib/theme'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [themeDark, setThemeDarkState] = useState(() => readThemeDark())

  useEffect(() => {
    applyThemeDark(themeDark)
  }, [themeDark])

  const setThemeDark = useCallback((value) => {
    setThemeDarkState((prev) => (typeof value === 'function' ? value(prev) : value))
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeDarkState((prev) => !prev)
  }, [])

  const value = useMemo(
    () => ({ themeDark, setThemeDark, toggleTheme }),
    [themeDark, setThemeDark, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme harus dipakai di dalam ThemeProvider')
  }
  return ctx
}
