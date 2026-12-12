import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { apps, people, services, type App, type Link } from '@/data/site'
import { Logo, LogoDefs } from '@/components/Logos'
import { ThemeToggle } from '@/components/ThemeToggle'
import { reducedMotion, useReveal, useScrollProgress } from '@/lib/scroll'

/* ═══════════════════════════════════════════════════════════════
   akts.tr · Cihaz
   Sayfanın tek fikri: işin kendisini göstermek. Görünüm cihaz.css'te;
   burada yalnız yapı ve kaydırmanın ürettiği birkaç değişken var.
   ═══════════════════════════════════════════════════════════════ */

const dis = (href: string) => /^https?:/.test(href)
const disProps = (href: string) => (dis(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})
const yumusak = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
const sinir = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

function Krom() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const bak = () => el.classList.toggle('is-kaydi', window.scrollY > 4)
    bak()
    window.addEventListener('scroll', bak, { passive: true })
    return () => window.removeEventListener('scroll', bak)
  }, [])
  return (
    <header ref={ref} className="cz-krom">
      <a className="cz-marka" href="#ust" aria-label="Akts Studio, sayfanın başı">
        Akts Studio
      </a>
      <nav aria-label="Bölümler">
        <a href="#uygulamalar">Uygulamalar</a>
        <a href="#servisler">Servisler</a>
        <a href="#iletisim">İletişim</a>
        <ThemeToggle />
      </nav>
    </header>
  )
}

function Telefon({ app, className }: { app: App; className?: string }) {
  return (
    <div className={`cz-tel${className ? ` ${className}` : ''}`}>
      <img src={app.shot} alt={`${app.name} uygulamasının ekranı`} loading="lazy" decoding="async" />
    </div>
  )
}

/* 1. Açılış: üç ekran yelpaze gibi duruyor, kaydırdıkça açılıp yan yana diziliyor */
function Acilis() {
  const sahne = useRef<HTMLDivElement>(null)
  const bolum = useScrollProgress<HTMLElement>('pin', (p) => {
    const el = sahne.current
    if (!el) return
    el.style.setProperty('--e', yumusak(sinir(p / 0.7)).toFixed(4))
    el.style.setProperty('--etiket', sinir((p - 0.62) / 0.22).toFixed(4))
  })
  return (
    <section ref={bolum} className="cz-acilis" id="ust" aria-labelledby="cz-baslik">
      <div ref={sahne} className="cz-acilis-sahne">
        <div className="cz-acilis-yazi">
          <p className="cz-ust-baslik">Akts Studio · İstanbul</p>
          <h1 id="cz-baslik">
            Android uygulamaları, <span>siteler ve servisler</span>
          </h1>
          <p>Akts Studio’nun yayındaki her şey burada. Bir uygulamayı aç, doğrudan sitesine gidersin.</p>
        </div>
        {apps.length > 0 ? (
        <div className="cz-yelpaze" style={{ ['--n' as string]: apps.length }}>
          {apps.map((app, i) => {
            const k = i - (apps.length - 1) / 2
            return (
            <div
              key={app.name}
              className="cz-yelpaze-tel"
              style={{
                ['--k' as string]: k,
                ['--yan' as string]: k === 0 ? 0 : 1,
                zIndex: apps.length - Math.round(Math.abs(k) * 2),
                animationDelay: `${0.1 + Math.abs(k) * 0.1}s`,
              }}
            >
              <Telefon app={app} />
              <p className="cz-yelpaze-ad">
                <b>{app.name}</b>
                <span>{app.tagline}</span>
              </p>
            </div>
            )
          })}
        </div>
        ) : null}
      </div>
    </section>
  )
}

/* 2. Telefon sabit kalıyor; soldaki yazılar geçtikçe ekranı değişiyor */
function Uygulamalar() {
  const [aktif, setAktif] = useState(0)
  const bos = apps.length === 0
  const yazilar = useRef<(HTMLElement | null)[]>([])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (list) => {
        for (const it of list) {
          if (it.isIntersecting) setAktif(Number((it.target as HTMLElement).dataset.sira))
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    yazilar.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  if (bos) return null
  return (
    <section className="cz-uygulamalar" id="uygulamalar" aria-label="Uygulamalar">
      <div className="cz-uyg-izgara">
        <div>
          {apps.map((app, i) => (
            <article
              key={app.name}
              ref={(el) => {
                yazilar.current[i] = el
              }}
              data-sira={i}
              className="cz-uyg-yazi"
            >
              <div className="cz-uyg-tel-mobil" style={{ ['--renk' as string]: app.stage.glow }}>
                <div className="cz-parilti" aria-hidden="true" />
                <Telefon app={app} />
              </div>
              <Logo name={app.icon} className="cz-ikon" />
              <p className="cz-ust-baslik cz-sira">
                {String(i + 1).padStart(2, '0')} / {String(apps.length).padStart(2, '0')}
              </p>
              <h2>{app.name}</h2>
              <p className="cz-slogan">{app.tagline}</p>
              <p>{app.desc}</p>
              <ul className="cz-etiketler" aria-label="Platformlar">
                {app.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <a className="cz-dugme" href={app.href} {...disProps(app.href)}>
                Siteye git <ArrowUpRight aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        <div className="cz-sabit" aria-hidden="true">
          <div className="cz-sabit-ic" style={{ ['--parilti' as string]: apps[aktif]?.stage.glow }}>
            <div className="cz-parilti" />
            <div className="cz-tel">
              {apps.map((app, i) => (
                <img
                  key={app.name}
                  src={app.shot}
                  alt=""
                  decoding="async"
                  className={i < aktif ? 'is-once' : i === aktif ? 'is-aktif' : undefined}
                />
              ))}
            </div>
            <div className="cz-sayac">
              {apps.map((app, i) => (
                <i key={app.name} className={i === aktif ? 'is-aktif' : undefined} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* İmleç kartı birkaç derece eğer; dokunmatikte ve azaltılmış harekette kapalı */
function egim(e: RPointerEvent<HTMLAnchorElement>) {
  if (e.pointerType !== 'mouse' || reducedMotion()) return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  el.classList.add('is-tut')
  el.style.setProperty('--ry', `${(x * 6).toFixed(2)}deg`)
  el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`)
}
function egimBirak(e: RPointerEvent<HTMLAnchorElement>) {
  const el = e.currentTarget
  el.classList.remove('is-tut')
  el.style.removeProperty('--rx')
  el.style.removeProperty('--ry')
}

function ServisKarti({ s }: { s: Link }) {
  const [baslik, ...ek] = s.desc.split(' · ')
  return (
    <a
      className="cz-servis"
      href={s.href}
      {...disProps(s.href)}
      style={{ ['--k-bg' as string]: s.card?.bg, ['--k-fg' as string]: s.card?.fg, ['--k-cizgi' as string]: s.card ? 'transparent' : undefined, ['--k-cip' as string]: s.card ? undefined : 'var(--cz-z)' }}
      onPointerMove={egim}
      onPointerLeave={egimBirak}
    >
      <span className="cz-ikon">
        <Logo name={s.icon} />
      </span>
      <div>
        <h3>{s.name}</h3>
        <p>{baslik}</p>
      </div>
      <div className="cz-servis-alt">
        <span>{ek.join(' · ') || new URL(s.href).host}</span>
        <span className="cz-ok" aria-hidden="true">
          <ArrowUpRight />
        </span>
      </div>
    </a>
  )
}

function Servisler() {
  const baslik = useReveal<HTMLDivElement>()
  const izgara = useReveal<HTMLDivElement>()
  if (services.length === 0) return null
  return (
    <section className="cz-bolum" id="servisler" aria-labelledby="cz-servisler">
      <div ref={baslik} className="cz-belir">
        <p className="cz-ust-baslik">Servisler</p>
        <h2 id="cz-servisler">Tarayıcıdan açılan araçlar</h2>
        <p>Posta, video üretimi ve otomasyon. Hepsi Akts Studio’nun kendi sunucularında.</p>
      </div>
      <div ref={izgara} className={`cz-izgara cz-belir${services.length === 3 ? ' is-uclu' : ''}`}>
        {services.map((s) => (
          <ServisKarti key={s.name} s={s} />
        ))}
      </div>
    </section>
  )
}

function Avatar({ src, initials }: { src?: string; initials: string }) {
  const [bozuk, setBozuk] = useState(false)
  if (!src || bozuk) {
    return (
      <span className="cz-avatar cz-avatar-harf" aria-hidden="true">
        {initials}
      </span>
    )
  }
  return <img className="cz-avatar" src={src} alt="" width={120} height={120} onError={() => setBozuk(true)} />
}

function Kisi() {
  const ref = useReveal<HTMLDivElement>()
  const kisi = people[0]
  if (!kisi) return null
  return (
    <section className="cz-bolum" aria-labelledby="cz-kisi">
      <div ref={ref} className="cz-belir">
        <p className="cz-ust-baslik">Arkasındaki kişi</p>
        <h2 id="cz-kisi">Tek kişilik bir stüdyo</h2>
        <div className="cz-kisi">
          <Avatar src={kisi.avatar} initials={kisi.initials} />
          <div>
            <h3>
              {kisi.name}
              {kisi.aka ? <> <small>{kisi.aka}</small></> : null}
            </h3>
            <p>{kisi.role}</p>
            <div className="cz-baglar">
              {kisi.links.map((l) => (
                <a key={l.name} href={l.href} {...disProps(l.href)}>
                  {l.name}
                  {dis(l.href) ? <ArrowUpRight aria-hidden="true" /> : null}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Son() {
  const ref = useReveal<HTMLDivElement>()
  return (
    <footer className="cz-son" id="iletisim">
      <div ref={ref} className="cz-belir">
        <h2>Bir fikrin mi var?</h2>
        <p>Uygulama, site ya da servis. Ne düşündüğünü yaz, birlikte bakalım.</p>
        <a className="cz-dugme" href="mailto:eymen@akts.tr">
          eymen@akts.tr
        </a>
      </div>
      <div className="cz-taban">
        <span>© {new Date().getFullYear()} Akts Studio · İstanbul</span>
        <nav aria-label="Alt bağlantılar">
          <a href="/gizlilik.html">Gizlilik</a>
          <a href="https://github.com/Akts-Studio" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  )
}

export function Cihaz() {
  return (
    <div className="cz">
      <LogoDefs />
      <Krom />
      <main>
        <Acilis />
        <Uygulamalar />
        <Servisler />
        <Kisi />
      </main>
      <Son />
    </div>
  )
}
