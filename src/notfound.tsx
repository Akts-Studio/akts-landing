import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import NotFound from './pages/NotFound'
import './index.css'
import { pikoYukle } from './lib/piko'

pikoYukle({ gez: false })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NotFound />
  </StrictMode>,
)
