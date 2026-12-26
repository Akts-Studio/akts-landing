import { Alt, Ok, Ust } from '@/components'
import { urunler } from '@/data/site'
import yerler from '@/gen/studyo.json'
import { asset } from '@/lib/asset'
import { Sahne } from '@/lib/Sahne'

const kare = (i: number) => asset(`sahne/studyo/${String(i).padStart(2, '0')}.webp`)
const noktalar = urunler.filter((u) => u.id in yerler[0]).map((u) => ({ id: u.id, ad: u.ad, href: '#' + u.id }))
const BOY = { tam: '100vw', genis: '(max-width: 820px) 160vw, 66vw', dar: '(max-width: 820px) 160vw, 78vw', ucte: '(max-width: 820px) 160vw, 60vw' }

export default function App() {
  return (
    <>
      <Ust koyu />
      <main id="ana" tabIndex={-1}>
        <section className="acilis" aria-labelledby="bas">
          <Sahne
            kare={kare} yerler={yerler as Record<string, number[]>[]} noktalar={noktalar} w={1920} h={1200} dikey={0.6}
            dar={asset('sahne/studyo-dar.webp')}
            orta={{ src: asset('sahne/studyo.webp'), srcSet: `${asset('sahne/studyo-1280.webp')} 1280w, ${asset('sahne/studyo.webp')} 2560w` }}
            alt="Koyu bir stüdyoda beyaz, dev bir a harfi: Akts Studio’nun işareti. Çevresindeki kaidelerde stüdyonun uygulamaları duruyor."
          />
          <div className="kap acilis-yazi">
            <h1 id="bas">Uygulama, oyun ve araç yapan küçük bir stüdyo.</h1>
            <a className="dugme" href="#urunler">Ürünlere bak</a>
          </div>
        </section>

        <section id="urunler" aria-labelledby="ur-b">
          <h2 id="ur-b" className="gizli">Ürünler</h2>
          <ul className="izgara">
            {urunler.map((u) => (
              <li key={u.id} id={u.id} className={u.boy}>
                <a href={u.href}>
                  <span className="cekim">
                    <img src={asset(`sahne/${u.sahne}-2000.webp`)} srcSet={`${asset(`sahne/${u.sahne}-1000.webp`)} 1000w, ${asset(`sahne/${u.sahne}-2000.webp`)} 2000w`}
                      sizes={BOY[u.boy]} width={2000} height={1250} alt={u.alt} loading="lazy" decoding="async" style={{ objectPosition: `${u.odak} 50%` }} />
                  </span>
                  <span className="yazi">
                    <h3>{u.ad}</h3>
                    <span className="ozet">{u.ozet}</span>
                    <span className="yer">{u.yer}</span>
                    <span className="git">{u.adres}<Ok /></span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="eymen" aria-labelledby="ey-b">
          <a href="https://eymen.akts.tr">
            <img src={asset('sahne/eymen-2000.webp')} srcSet={`${asset('sahne/eymen-1000.webp')} 1000w, ${asset('sahne/eymen-2000.webp')} 2000w`} sizes="100vw" width={2000} height={760} alt="" loading="lazy" decoding="async" />
            <span className="kap yazi">
              <h2 id="ey-b">Stüdyonun arkasında Eymen Aktaş var.</h2>
              <span className="git">Portfolyosunu gör<Ok /></span>
            </span>
          </a>
        </section>
      </main>
      <Alt />
    </>
  )
}
