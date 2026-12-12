/* Piko: PaketSoft'un maskotu sayfada gezer, sağ altta soruları yanıtlar.
   Kod public/piko/ altında, eymen.akts.tr ile aynı dosyalar; Vite'a
   girmez, sayfa yüklendikten sonra tarayıcı boştayken alınır. */
type Ayar = { satirlar?: Record<string, string>; gez?: boolean }

export function pikoYukle(ayar: Ayar = {}) {
  if (typeof window === 'undefined') return
  const yukle = () => {
    const adres = '/piko/piko.js'
    import(/* @vite-ignore */ adres)
      .then((m: { piko: (a: Ayar) => void }) => m.piko(ayar))
      .catch(() => {})
  }
  const bos = (f: () => void) =>
    'requestIdleCallback' in window ? window.requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 600)
  if (document.readyState === 'complete') bos(yukle)
  else window.addEventListener('load', () => bos(yukle), { once: true })
}
