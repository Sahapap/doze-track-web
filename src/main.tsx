import '@fontsource-variable/noto-sans-thai'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createTheme, CssBaseline, ThemeProvider } from '@mui/material'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './style.css'

const surveyTheme = createTheme({
  palette: { mode: 'dark', background: { default: '#0b121c' }, primary: { main: '#85baf4' } },
  typography: {
    fontFamily: '"Noto Sans Thai Variable", sans-serif',
    button: { textTransform: 'none', fontWeight: 700 },
  },
  shape: { borderRadius: 12 },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider theme={surveyTheme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
