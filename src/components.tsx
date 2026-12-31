import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { urunler } from '@/data/site'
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

function Tema() {
  const [koyu, setKoyu] = useState(koyuMu)
  return (
    <button className="tema" type="button" aria-label={koyu ? 'Açık temaya geç' : 'Koyu temaya geç'} onClick={() => { temaKoy(!koyu); setKoyu(!koyu) }}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <mask id="ay"><rect width="24" height="24" fill="#fff" /><circle className="oyuk" cx="12" cy="12" r="7" fill="#000" /></mask>
        <circle className="gok" cx="12" cy="12" r="5" fill="currentColor" mask="url(#ay)" />
        <path className="isin" d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  )
}

/** Yüzen çubuk: kaydırınca toplanır, Ürünler çubuğun kendisini aşağı doğru açar. Telefonda aynı panel menü olur. */
export function Ust({ ana = '' }: { ana?: string }) {
  const [acik, setAcik] = useState(false)
  const [kay, setKay] = useState(false)
  const kok = useRef<HTMLElement>(null)
  const [iz, setIz] = useState<{ x: number; w: number } | null>(null)
  useEffect(() => {
    const oku = () => setKay(scrollY > 24)
    oku()
    addEventListener('scroll', oku, { passive: true })
    return () => removeEventListener('scroll', oku)
  }, [])
  useEffect(() => {
    if (!acik) return
    const tus = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setAcik(false)
      kok.current?.querySelectorAll<HTMLElement>('[aria-expanded]').forEach((b) => { if (b.offsetParent) b.focus() })
    }
    const disari = (e: Event) => { if (!kok.current?.contains(e.target as Node)) setAcik(false) }
    addEventListener('keydown', tus)
    addEventListener('pointerdown', disari)
    addEventListener('focusin', disari)
    return () => { removeEventListener('keydown', tus); removeEventListener('pointerdown', disari); removeEventListener('focusin', disari) }
  }, [acik])
  const uzerinde = (e: PointerEvent<HTMLElement>) => { if (e.pointerType === 'mouse') setIz({ x: e.currentTarget.offsetLeft, w: e.currentTarget.offsetWidth }) }
  const ac = { type: 'button' as const, 'aria-expanded': acik, 'aria-controls': 'panel', onClick: () => setAcik(!acik) }
  return (
    <header className="ust" ref={kok} data-kay={kay || acik || undefined} data-acik={acik || undefined}>
      <a className="atla" href="#ana">İçeriğe geç</a>
      <div className="cubuk">
        <div className="sira">
          <a className="marka" href={ana || '#ana'}><Isaret boy={22} />Akts Studio</a>
          <nav aria-label="Sayfa" onPointerLeave={() => setIz(null)}>
            <span className="iz" aria-hidden="true" data-on={iz ? '' : undefined} style={iz ? { translate: `${iz.x}px 0`, width: iz.w } : undefined} />
            <button {...ac} onPointerEnter={uzerinde}>Ürünler<svg className="ucu" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></button>
            <a href="https://eymen.akts.tr" onPointerEnter={uzerinde}>Eymen Aktaş</a>
            <a href="https://github.com/Akts-Studio" onPointerEnter={uzerinde}>GitHub</a>
          </nav>
          <div className="sag">
            <Tema />
            <a className="dugme" href="mailto:eymen@akts.tr">Bize yaz</a>
            <button className="menu" {...ac} aria-label={acik ? 'Menüyü kapat' : 'Menüyü aç'}><i /><i /></button>
          </div>
        </div>
        <div className="panel" id="panel">
          <div>
            <ul onClick={() => setAcik(false)}>
              {urunler.map((u) => (
                <li key={u.id}><a href={u.href}><img src={asset(`logo/${u.logo}`)} width={40} height={40} alt="" /><span><b>{u.ad}</b><small>{u.yer}</small></span></a></li>
              ))}
            </ul>
            <p className="panel-alt"><a href="https://eymen.akts.tr">Eymen Aktaş</a><a href="https://github.com/Akts-Studio">GitHub</a><a href="/durum">Durum</a><a href="/discord">Discord</a><a href="mailto:eymen@akts.tr">Bize yaz</a></p>
          </div>
        </div>
      </div>
    </header>
  )
}

/** Kapanış: siyah blok, altta stüdyonun adı; imleç harflerin üstünde ışık gibi gezer. */
export function Alt() {
  const isik = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--ix', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--iy', `${e.clientY - r.top}px`)
  }
  return (
    <footer className="alt">
      <div className="kap">
        <div className="alt-ust">
          <div className="alt-soz"><Isaret boy={34} /><p>Bir fikrin varsa ya da ürünlerden biri hakkında yazacaksan:</p><a className="posta" href="mailto:eymen@akts.tr">eymen@akts.tr</a></div>
          <nav aria-label="Alt menü">
            <div><h2>Ürünler</h2><ul>{urunler.map((u) => <li key={u.id}><a href={u.href}>{u.ad}</a></li>)}</ul></div>
            <div><h2>Stüdyo</h2><ul><li><a href="https://eymen.akts.tr">Eymen Aktaş</a></li><li><a href="https://github.com/Akts-Studio">GitHub</a></li><li><a href="/durum">Durum</a></li><li><a href="/discord">Discord</a></li><li><a href="https://n8n.akts.tr">n8n</a></li></ul></div>
            <div><h2>Yasal</h2><ul><li><a href={asset('gizlilik.html')}>Gizlilik</a></li></ul></div>
          </nav>
        </div>
        <p className="alt-son">© {new Date().getFullYear()} Akts Studio</p>
      </div>
      <div className="dev" aria-hidden="true" onPointerMove={isik}><span>Akts Studio</span><span className="isikli">Akts Studio</span></div>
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
