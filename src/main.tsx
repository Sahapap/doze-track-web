import '@fontsource-variable/noto-sans-thai'
import '@fontsource-variable/manrope'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createTheme, CssBaseline, ThemeProvider } from '@mui/material'
import { BrowserRouter, useLocation } from 'react-router-dom'
import App from './App'
import './style.css'

const theme = createTheme({
  typography: { fontFamily: '"Manrope Variable", sans-serif' },
  palette: {
    background: { default: '#f4f7fc' },
    text: { primary: '#142243' },
    primary: { main: '#305be2' },
  },
})

const surveyTheme = createTheme({
  palette: { mode: 'dark', background: { default: '#0b121c' }, primary: { main: '#85baf4' } },
  typography: { fontFamily: '"Noto Sans Thai Variable", sans-serif', button: { textTransform: 'none', fontWeight: 700 } },
  shape: { borderRadius: 12 },
})

function ThemedApp() {
  const drive = useLocation().pathname.startsWith('/drive')
  return <ThemeProvider theme={drive ? theme : surveyTheme}>
    <CssBaseline />
    <App />
  </ThemeProvider>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemedApp />
    </BrowserRouter>
  </StrictMode>,
)
