import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './styles/dark-theme.css'
import './styles/dark-theme-text.css'
import './styles/dark-theme-hero.css'
import './styles/statistik-dark.css'
import { initTheme } from './lib/theme'
import { ThemeProvider } from './contexts/ThemeContext'
import App from './App.jsx'

initTheme()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
)
