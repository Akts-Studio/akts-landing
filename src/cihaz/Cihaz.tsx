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

type Bag = { id: string; ad: string }
const BOLUMLER: Bag[] = [
  ...(apps.length ? [{ id: 'uygulamalar', ad: 'Uygulamalar' }] : []),
  ...(services.length ? [{ id: 'servisler', ad: 'Servisler' }] : []),
  ...(people.length ? [{ id: 'kisi', ad: 'Stüdyo' }] : []),
  { id: 'iletisim', ad: 'İletişim' },
]

function Krom() {
  const ref = useRef<HTMLElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const menuBtn = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [acik, setAcik] = useState(false)
  const [aktif, setAktif] = useState<string | null>(null)
  const [pil, setPil] = useState<{ x: number; w: number } | null>(null)

  // Kaydırma: gölge ve etkin bölüm. Tek pasif dinleyici, karede bir ölçüm.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const bak = () => {
      raf = 0
      el.classList.toggle('is-kaydi', window.scrollY > 4)
      const cizgi = window.innerHeight * 0.38
      let id: string | null = null
      for (const b of BOLUMLER) {
        const r = document.getElementById(b.id)?.getBoundingClientRect()
        if (r && r.top <= cizgi && r.bottom > cizgi) id = b.id
      }
      if (!id && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) id = 'iletisim'
      setAktif(id)
    }
    const tik = () => { if (!raf) raf = requestAnimationFrame(bak) }
    bak()
    window.addEventListener('scroll', tik, { passive: true })
    window.addEventListener('resize', tik, { passive: true })
    return () => {
      window.removeEventListener('scroll', tik)
      window.removeEventListener('resize', tik)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Kayan gösterge: etkin bağlantının yerini ve genişliğini ölç
  useEffect(() => {
    const olc = () => {
      const a = aktif ? navRef.current?.querySelector<HTMLAnchorElement>(`a[href="#${aktif}"]`) : null
      setPil(a && a.offsetWidth > 0 ? { x: a.offsetLeft, w: a.offsetWidth } : null)
    }
    olc()
    window.addEventListener('resize', olc)
    document.fonts?.ready.then(olc)
    return () => window.removeEventListener('resize', olc)
  }, [aktif])

  // Mobil menü: Escape, dışarı tıklama, geniş ekrana geçiş kapatır; odak yönetimi
  useEffect(() => {
    const menu = menuRef.current
    if (menu) menu.inert = !acik
    if (acik) menu?.querySelector<HTMLAnchorElement>('a')?.focus({ preventScroll: true })
    if (!acik) return
    const tus = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setAcik(false); menuBtn.current?.focus() }
    }
    const dis = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAcik(false)
    }
    const genis = window.matchMedia('(min-width: 761px)')
    const degis = () => { if (genis.matches) setAcik(false) }
    window.addEventListener('keydown', tus)
    document.addEventListener('pointerdown', dis)
    genis.addEventListener('change', degis)
    return () => {
      window.removeEventListener('keydown', tus)
      document.removeEventListener('pointerdown', dis)
      genis.removeEventListener('change', degis)
    }
  }, [acik])

  const baglar = (onClick?: () => void) =>
    BOLUMLER.map((b) => (
      <a key={b.id} href={`#${b.id}`} aria-current={aktif === b.id ? 'true' : undefined} onClick={onClick}>
        {b.ad}
      </a>
    ))

  return (
    <header ref={ref} className={`cz-krom${acik ? ' is-acik' : ''}`}>
      <div className="cz-krom-sira">
        <a className="cz-marka" href="#ust" aria-label="Akts Studio, sayfanın başı">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} width="30" height="30" alt="" />
          <span>Akts Studio</span>
        </a>
        <nav ref={navRef} className={`cz-krom-nav${pil ? ' is-var' : ''}`} aria-label="Bölümler">
          <span
            className="cz-pil"
            aria-hidden="true"
            style={pil ? { ['--x' as string]: `${pil.x}px`, ['--w' as string]: `${pil.w}px` } : undefined}
          />
          {baglar()}
        </nav>
        <div className="cz-krom-sag">
          <ThemeToggle />
          <a className="cz-krom-cta" href="mailto:eymen@akts.tr">Yaz bana</a>
          <button
            ref={menuBtn}
            type="button"
            className="cz-menu-btn"
            aria-label={acik ? 'Menüyü kapat' : 'Menüyü aç'}
            aria-expanded={acik}
            aria-controls="cz-menu"
            onClick={() => {
              setAcik((a) => !a)
              if (acik) menuBtn.current?.focus()
            }}
          >
            <i />
            <i />
          </button>
        </div>
      </div>
      <div ref={menuRef} className="cz-krom-menu" id="cz-menu">
        <div>
          <nav aria-label="Bölümler, mobil">{baglar(() => setAcik(false))}</nav>
          <div className="cz-krom-menu-alt">
            <a href="mailto:eymen@akts.tr">eymen@akts.tr</a>
            <a href="https://github.com/Akts-Studio" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://eymen.akts.tr">Portfolyo</a>
          </div>
        </div>
      </div>
    </header>
  )
}

/* Android ekranı: görüntüde durum çubuğu yoksa ekranın üst rengini alan bir çubuk eklenir */
function Ekran({ app, alt, className, lazy }: { app: App; alt: string; className?: string; lazy?: boolean }) {
  const [ust, yazi] = app.durum ?? []
  return (
    <div
      className={`cz-sayfa${app.durum ? ' has-durum' : ''}${className ? ` ${className}` : ''}`}
      style={app.durum ? { ['--cz-ust' as string]: ust, ['--cz-dy' as string]: yazi } : undefined}
    >
      {app.durum && (
        <div className="cz-durum" aria-hidden="true">
          <span>9:41</span>
          <span>
            <svg viewBox="0 0 16 12"><path d="M8 11.5 .6 4.1a10.5 10.5 0 0 1 14.8 0z" /></svg>
            <svg viewBox="0 0 16 12"><path d="M15 1v10h-2.4V1zM11 4v7H8.6V4zM7 6.5V11H4.6V6.5zM3 9v2H.6V9z" /></svg>
            <svg viewBox="0 0 10 16"><path d="M3 0h4v1.5h1.5c.8 0 1.5.7 1.5 1.5v11.5c0 .8-.7 1.5-1.5 1.5h-7C.7 16 0 15.3 0 14.5V3c0-.8.7-1.5 1.5-1.5H3z" /></svg>
          </span>
        </div>
      )}
      <img src={app.shot} alt={alt} loading={lazy ? 'lazy' : undefined} decoding="async" />
    </div>
  )
}

function Telefon({ app, className }: { app: App; className?: string }) {
  return (
    <div className={`cz-tel${className ? ` ${className}` : ''}`}>
      <div className="cz-tel-ekran">
        <Ekran app={app} alt={`${app.name} uygulamasının ekranı`} lazy />
      </div>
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
              <div className="cz-tel-ekran">
                {apps.map((app, i) => (
                  <Ekran
                    key={app.name}
                    app={app}
                    alt=""
                    className={i < aktif ? 'is-once' : i === aktif ? 'is-aktif' : undefined}
                  />
                ))}
              </div>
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
    <section className="cz-bolum" id="kisi" aria-labelledby="cz-kisi">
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

function useIstanbulSaati() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit' })
    const yaz = () => setT(f.format(new Date()))
    yaz()
    const id = window.setInterval(yaz, 20000)
    return () => window.clearInterval(id)
  }, [])
  return t
}

function Son() {
  const ref = useReveal<HTMLDivElement>()
  const saat = useIstanbulSaati()
  const kisiBag = people[0]?.links ?? []
  const sutunlar = [
    { ad: 'Uygulamalar', bag: apps.map((a) => ({ name: a.name, href: a.href })) },
    { ad: 'Servisler', bag: services.map((s) => ({ name: s.name, href: s.href })) },
    { ad: 'Bağlantılar', bag: kisiBag.map((l) => ({ name: l.name, href: l.href })) },
  ].filter((s) => s.bag.length > 0)
  const basa = () => {
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
    document.querySelector<HTMLAnchorElement>('.cz-krom .cz-marka')?.focus({ preventScroll: true })
  }
  return (
    <>
      <section className="cz-son" id="iletisim" aria-labelledby="cz-iletisim">
        <div ref={ref} className="cz-belir">
          <h2 id="cz-iletisim">Bir fikrin mi var?</h2>
          <p>Uygulama, site ya da servis. Ne düşündüğünü yaz, birlikte bakalım.</p>
          <a className="cz-dugme" href="mailto:eymen@akts.tr">
            eymen@akts.tr
          </a>
        </div>
      </section>
      <footer className="cz-alt">
        <div className="cz-alt-ic">
          <div className="cz-alt-ust">
            <div className="cz-alt-kim">
              <a className="cz-marka" href="#ust" aria-label="Akts Studio, sayfanın başı">
                <img src={`${import.meta.env.BASE_URL}favicon.svg`} width="30" height="30" alt="" loading="lazy" />
                <span>Akts Studio</span>
              </a>
              <p>Android uygulamaları, siteler ve servisler.</p>
              <span className="cz-alt-saat">
                <i aria-hidden="true" />
                <span>
                  İstanbul{saat ? <> · <time>{saat}</time></> : null}
                </span>
              </span>
            </div>
            {sutunlar.map((s) => (
              <nav key={s.ad} aria-label={s.ad}>
                <h2>{s.ad}</h2>
                <ul>
                  {s.bag.map((l) => (
                    <li key={l.name + l.href}>
                      <a href={l.href} {...disProps(l.href)}>
                        {l.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="cz-taban">
            <div className="cz-taban-sol">
              <span>© {new Date().getFullYear()} Akts Studio</span>
              <a href="/gizlilik.html">Gizlilik</a>
            </div>
            <button type="button" className="cz-basa" onClick={basa}>
              Başa dön
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </button>
          </div>
        </div>
      </footer>
    </>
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
