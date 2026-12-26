import { useState, type ReactNode } from 'react'
import { asset } from '@/lib/asset'
import { koyuMu, temaKoy } from '@/lib/tema'

export const Isaret = ({ boy = 40 }: { boy?: number }) => (
  <svg viewBox="15 18 35 33" height={boy} width={boy * (35 / 33)} fill="none" stroke="currentColor" strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M40 27.5C37.8 24.5 34.4 22.5 30.5 22.5C24 22.5 19 27.8 19 34.5C19 41.2 24 46.5 30.5 46.5C34.4 46.5 37.8 44.5 40 41.5" />
    <path d="M40 22.5V40.5C40 44 42 46.5 45.5 46.5" />
  </svg>
)
export const Ok = () => (
  <svg className="ok" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" /></svg>
)

export function Ust({ ana = '' }: { ana?: string }) {
  const [koyu, setKoyu] = useState(koyuMu)
  return (
    <header className="ust">
      <a className="atla" href="#ana">İçeriğe geç</a>
      <div className="kap">
        <a className="marka" href={ana || '#ana'}><Isaret boy={22} />Akts Studio</a>
        <nav aria-label="Sayfa">
          <a href={ana + '#urunler'}>Ürünler</a>
          <a href="https://eymen.akts.tr">Eymen Aktaş</a>
          <a href="https://github.com/Akts-Studio">GitHub</a>
        </nav>
        <button className="tema" type="button" aria-label={koyu ? 'Açık temaya geç' : 'Koyu temaya geç'} onClick={() => { temaKoy(!koyu); setKoyu(!koyu) }}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <mask id="ay"><rect width="24" height="24" fill="#fff" /><circle className="oyuk" cx="12" cy="12" r="7" fill="#000" /></mask>
            <circle className="gok" cx="12" cy="12" r="5" fill="currentColor" mask="url(#ay)" />
            <path className="isin" d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </header>
  )
}

export function Alt() {
  return (
    <footer className="alt">
      <div className="kap">
        <span>© {new Date().getFullYear()} Akts Studio</span>
        <a href="mailto:eymen@akts.tr">eymen@akts.tr</a>
        <a href="https://github.com/Akts-Studio">GitHub</a>
        <a href="https://n8n.akts.tr">n8n</a>
        <a href={asset('gizlilik.html')}>Gizlilik</a>
      </div>
    </footer>
  )
}

export function Sade({ children }: { children: ReactNode }) {
  return (
    <>
      <Ust ana={import.meta.env.BASE_URL} />
      <main id="ana" className="kap sade" tabIndex={-1}>{children}</main>
      <Alt />
    </>
  )
}
