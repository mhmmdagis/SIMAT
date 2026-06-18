const STORAGE_KEY = 'kp_theme'

export function readThemeDark() {
  if (typeof window === 'undefined') return false
  return localStorage.getItem(STORAGE_KEY) === 'dark'
}

export function applyThemeDark(dark) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  if (dark) {
    root.classList.add('theme-dark')
  } else {
    root.classList.remove('theme-dark')
  }
  try {
    localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light')
  } catch {
    /* ignore */
  }
}

export function initTheme() {
  applyThemeDark(readThemeDark())
}
