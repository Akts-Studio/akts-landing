import type { ReactNode } from 'react'
import { asset } from '@/lib/asset'

export const Isaret = ({ boy = 40 }: { boy?: number }) => (
  <svg viewBox="15 18 35 33" height={boy} width={boy * (35 / 33)} fill="none" stroke="currentColor" strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M40 27.5C37.8 24.5 34.4 22.5 30.5 22.5C24 22.5 19 27.8 19 34.5C19 41.2 24 46.5 30.5 46.5C34.4 46.5 37.8 44.5 40 41.5" />
    <path d="M40 22.5V40.5C40 44 42 46.5 45.5 46.5" />
  </svg>
)
export const Ok = () => (
  <svg className="ok" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" /></svg>
)

export function Ust({ ana = '', koyu = false }: { ana?: string; koyu?: boolean }) {
  return (
    <header className={koyu ? 'ust koyu' : 'ust'}>
      <a className="atla" href="#ana">İçeriğe geç</a>
      <div className="kap">
        <a className="marka" href={ana || '#ana'}><Isaret boy={26} />Akts Studio</a>
        <nav aria-label="Sayfa">
          <a href={ana + '#urunler'}>Ürünler</a>
          <a href="https://eymen.akts.tr">Eymen Aktaş</a>
          <a href="https://github.com/Akts-Studio">GitHub</a>
        </nav>
      </div>
    </header>
  )
}

export function Alt() {
  return (
    <footer className="alt">
      <div className="kap">
        <Isaret boy={72} />
        <a className="posta" href="mailto:eymen@akts.tr">eymen@akts.tr</a>
        <ul>
          <li><a href="https://github.com/Akts-Studio">GitHub</a></li>
          <li><a href="https://n8n.akts.tr">n8n</a></li>
          <li><a href={asset('gizlilik.html')}>Gizlilik</a></li>
          <li>© {new Date().getFullYear()} Akts Studio</li>
        </ul>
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
