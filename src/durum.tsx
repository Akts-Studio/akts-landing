import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Durum from '@/pages/Durum'
import './styles.css'

createRoot(document.getElementById('root')!).render(<StrictMode><Durum /></StrictMode>)
