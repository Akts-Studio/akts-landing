import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import './cihaz/cihaz.css'
import { pikoYukle } from './lib/piko'

pikoYukle({
  satirlar: {
    selam: "Selam, ben Piko! Eymen'i ve işlerini merak edersen sağ alttan bana sor.",
    uygulamalar: 'Telefonlardaki ekranlar uygulamaların kendisi.',
    servisler: 'Bunlar tarayıcıdan açılıyor, kurulum yok.',
    kisi: 'Hepsini tek kişi yapıyor: Eymen.',
    iletisim: 'Bir fikrin varsa yaz. Önce bana da sorabilirsin!',
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
