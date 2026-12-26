import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Alt, Ok, Ust } from '@/components'
import { urunler, type Urun } from '@/data/site'
import { asset } from '@/lib/asset'
import { useEgim, useIzle } from '@/lib/hareket'
import { BorderBeam } from '@/registry/akts/border-beam/border-beam'
import { ContourField } from '@/registry/akts/contour-field/contour-field'
import { Magnetic } from '@/registry/akts/magnetic/magnetic'
import { ProfileHoverCard } from '@/registry/akts/profile-hover-card/profile-hover-card'

function Ekran({ u, dur }: { u: Urun; dur: boolean }) {
  const v = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = v.current
    if (!el) return
    if (dur) { el.pause(); return }
    const g = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play().catch(() => {}); else el.pause() }, { threshold: 0.2 })
    g.observe(el)
    return () => g.disconnect()
  }, [dur])
  if (u.ekran === 'telefon') return <img src={asset(`ekran/${u.id}.webp`)} width={540} height={1180} alt="" />
  if (u.ekran === 'resim') return <img src={asset(`ekran/${u.id}.webp`)} width={1280} height={800} alt="" />
  return <video ref={v} src={asset(`kayit/${u.id}.mp4`)} poster={asset(`kayit/${u.id}.webp`)} width={1280} height={800} muted loop playsInline preload="none" />
}

function SeritEkrani({ u, dur }: { u: Urun; dur: boolean }) {
  const egim = useEgim<HTMLAnchorElement>()
  return (
    <a ref={egim} href={u.href} tabIndex={-1} className={`ekran-kap ${u.ekran}`}>
      <span className="ekran"><Ekran u={u} dur={dur} /></span>
      <span className="ekran-ad">{u.ad}</span>
    </a>
  )
}

function Urunler() {
  const [ust, setUst] = useState<Urun | null>(null)
  const [son, setSon] = useState<Urun | null>(null)
  const { ref, basla } = useIzle(!!ust)
  return (
    <section id="urunler" className="kap urunler" aria-labelledby="ur-b">
      <h2 id="ur-b">Ürünler</h2>
      <ul onPointerLeave={() => setUst(null)}>
        {urunler.map((u) => (
          <li key={u.id} id={u.id} onPointerEnter={(e) => { if (e.pointerType === 'mouse') { if (!ust) basla(e); setUst(u); setSon(u) } }}>
            <a href={u.href}>
              <img src={asset(`logo/${u.logo}`)} width={52} height={52} alt="" loading="lazy" />
              <h3>{u.ad}</h3>
              <p>{u.ozet}</p>
              <span className="yer">{u.yer}</span>
              <span className="git">{u.adres}<Ok /></span>
            </a>
          </li>
        ))}
      </ul>
      {createPortal(
        <div className="izleyen" ref={ref} data-acik={ust ? '' : undefined} aria-hidden="true">
          {son && <div key={son.id} className={son.ekran}><img src={asset(son.ekran === 'kayit' ? `kayit/${son.id}.webp` : `ekran/${son.id}.webp`)} alt="" /></div>}
        </div>, document.body)}
    </section>
  )
}

function Profil() {
  const egim = useEgim<HTMLDivElement>()
  return (
    <section className="son" aria-labelledby="ey-b">
      <ContourField className="cizgiler" terrain="ridge" density="fine" />
      <h2 id="ey-b" className="gizli">Stüdyonun arkasındaki kişi</h2>
      <div className="profil" ref={egim}>
        <BorderBeam className="isik" variant="beam" speed="normal"><ProfileHoverCard surface="card" name="Eymen Aktaş" handle="eymenaktas" avatar={asset('logo/eymen.webp')} verified={false} followable={false} stats={[]} entrance="none"
          bio="Akts Studio’daki her şeyi tasarlayıp yazıyor. PaketSoft’un kurucusu, BlankReel’de developer."
          socials={[{ kind: 'github', href: 'https://github.com/eymenaktas' }, { kind: 'website', href: 'https://eymen.akts.tr', label: 'eymen.akts.tr' }]} labels={{ links: 'Bağlantılar' }} /></BorderBeam>
        <a className="dugme" href="https://eymen.akts.tr">Portfolyo<Ok /></a>
      </div>
    </section>
  )
}

export default function App() {
  const [dur, setDur] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  return (
    <>
      <Ust />
      <main id="ana" tabIndex={-1}>
        <section className="acilis" aria-labelledby="bas">
          <ContourField className="cizgiler" terrain="tide" density="fine" />
          <div className="kap">
            <h1 id="bas">Uygulama ve araç yapan küçük bir stüdyo.</h1>
            <p>Tasarımından sunucusuna kadar hepsi tek elden çıkıyor.</p>
            <div className="dugmeler"><Magnetic strength="soft"><a className="dugme" href="#urunler">Ürünlere bak</a></Magnetic><Magnetic strength="soft"><a className="dugme cizgili" href="mailto:eymen@akts.tr">Bize yaz</a></Magnetic></div>
          </div>
          <div className="serit-kap">
            {/* Ekranlar süs: aynı ürünler aşağıdaki listede adıyla ve bağlantısıyla var. */}
            <div className="serit" aria-hidden="true">
              {urunler.map((u) => <SeritEkrani key={u.id} u={u} dur={dur} />)}
            </div>
            <div className="kap"><button className="durdur" type="button" onClick={() => setDur(!dur)}>{dur ? 'Kayıtları oynat' : 'Kayıtları durdur'}</button></div>
          </div>
        </section>

        <Urunler />

        <Profil />
      </main>
      <Alt />
    </>
  )
}
