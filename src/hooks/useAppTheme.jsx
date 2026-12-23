import { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext(null)

export function AppThemeProvider({ children }) {
  const [dark, setDark] = useState(() => localStorage.getItem('memoir-theme') === 'dark')

  useEffect(() => {
    const mode = dark ? 'dark' : 'light'
    document.documentElement.dataset.theme = mode
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('memoir-theme', mode)
  }, [dark])

  const toggleTheme = () => setDark((prev) => !prev)

  return (
    <ThemeContext.Provider value={{ dark, setDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useAppTheme() {
  const ctx = useContext(ThemeContext)
  if (ctx) return ctx
  return {
    dark: typeof window !== 'undefined' && localStorage.getItem('memoir-theme') === 'dark',
    setDark: () => {},
    toggleTheme: () => {},
  }
}
