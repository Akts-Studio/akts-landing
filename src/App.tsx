import { Cihaz } from '@/cihaz/Cihaz'

/* Ana sayfa. Tasarımın tamamı src/cihaz altında; içerik
   src/data/site.ts'te. Gizlilik ve 404 sayfaları kendi
   girişlerinden (src/gizlilik.tsx, src/notfound.tsx) yüklenir. */
export default function App() {
  return <Cihaz />
}
