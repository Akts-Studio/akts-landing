import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Gizlilik from './pages/Gizlilik'
import './index.css'
import { pikoYukle } from './lib/piko'

pikoYukle({ satirlar: { selam: 'Selam, ben Piko! Bir şey merak edersen sağ alttayım.' } })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Gizlilik />
  </StrictMode>,
)
