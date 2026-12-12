import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ThemeToggle } from '@/components/ThemeToggle'
import { reducedMotion, useScrollProgress } from '@/lib/scroll'
import { apps, people, services, type App } from '@/data/site'

/* ═══════════════════════════════════════════════════════════════
   akts.tr · Sahne

   Sayfa bir dizi tam ekran sahne. Giriş kelimesinin noktası ilk
   uygulamanın rengi; içine girildiğinde ekran o renge boyanır. Her
   uygulama ekranın tamamını kaplayan kendi görüntüsüyle başlar ve
   kaydırdıkça telefonun içine çekilir. Servisler yatay akar, kişi
   bir dairenin içinden büyür, sayfa ters renkte tek soruyla biter.

   İçerik src/data/site.ts'ten gelir; burada metin uydurulmuyor.
   ═══════════════════════════════════════════════════════════════ */

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeIn = (t: number) => t * t * t

const DISCORD = 'https://discord.com/users/1507392064206278919'
/** "a · b" biçimindeki kısa açıklamayı iki düzgün cümleye çevirir */
const cumle = (s: string) =>
  s
    .split(' · ')
    .map((p) => p.charAt(0).toLocaleUpperCase('tr') + p.slice(1))
    .join('. ')
    .replace(/([^.])$/, '$1.')
const host = (href: string) => href.replace(/^https?:\/\//, '').replace(/\/$/, '')

/* Bölüm rengi: data-zemin taşıyan öğe ekranın ortasına gelince arka
   katman o renge geçer. Boş değer temanın kendi zeminine döner. */
function useZemin() {
  const layer = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('[data-zemin]')]
    const io = new IntersectionObserver(
      (list) => {
        for (const e of list) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          if (layer.current) layer.current.style.backgroundColor = el.dataset.zemin || 'transparent'
          setActive(els.indexOf(el))
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  return { layer, active }
}

function Saat() {
  const fmt = () =>
    new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit' }).format(new Date())
  const [t, setT] = useState(fmt)
  useEffect(() => {
    const id = window.setInterval(() => setT(fmt()), 20_000)
    return () => window.clearInterval(id)
  }, [])
  return <time>{t}</time>
}

function Ust() {
  return (
    <header className="sh-ust">
      <a href="#" className="marka" aria-label="Akts Studio, başa dön">
        akts.
      </a>
      <nav aria-label="Bölümler">
        <a href="#uygulamalar">Uygulamalar</a>
        <a href="#servisler">Servisler</a>
        <a href="#kisi">Kişi</a>
        <ThemeToggle />
      </nav>
    </header>
  )
}

function Giris({ first }: { first: App }) {
  const word = useRef<HTMLHeadingElement>(null)
  const dot = useRef<HTMLSpanElement>(null)
  const tul = useRef<HTMLDivElement>(null)

  // Büyütmenin merkezi noktanın tam ortası. offset* değerleri
  // transform'dan etkilenmez; nokta giriş animasyonunda sıfır
  // ölçekteyken bile doğru ölçülür.
  useLayoutEffect(() => {
    const place = () => {
      const w = word.current
      const d = dot.current
      if (!w || !d) return
      const cx = d.offsetLeft - w.offsetLeft + d.offsetWidth / 2
      const cy = d.offsetTop - w.offsetTop + d.offsetHeight / 2
      w.style.setProperty('--odak', `${cx}px ${cy}px`)
      // Nokta ekranın en uzak köşesine kadar büyümeli
      const need = ((2 * Math.hypot(window.innerWidth, window.innerHeight)) / Math.max(1, d.offsetWidth)) * 1.05
      w.dataset.max = need.toFixed(2)
    }
    place()
    document.fonts?.ready.then(place)
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [])

  const ref = useScrollProgress<HTMLElement>('pin', (p) => {
    const w = word.current
    if (!w) return
    const max = Number(w.dataset.max || 40)
    const z = easeIn(clamp(p / 0.92))
    w.style.setProperty('--zoom', (1 + z * (max - 1)).toFixed(3))
    tul.current?.style.setProperty('--tul', clamp((p - 0.78) / 0.16).toFixed(3))
  })

  return (
    <section ref={ref} className="sh-giris" data-zemin="" aria-labelledby="sh-baslik">
      <div className="sh-sahne">
        <h1 id="sh-baslik" ref={word} className="sh-dev" aria-label="akts">
          {['a', 'k', 't', 's'].map((ch, i) => (
            <span className="h anim" key={ch} aria-hidden="true">
              <span className="anim" style={{ '--i': i } as CSSProperties}>
                {ch}
              </span>
            </span>
          ))}
          <span ref={dot} className="n anim" aria-hidden="true" />
        </h1>
        <div ref={tul} className="sh-tul" style={{ background: first.stage.bg }} />
        <p className="kose sol">
          <b>Akts Studio</b>
          Android uygulamaları, siteler ve kendi sunucusunda çalışan servisler.
        </p>
        <p className="kose sag">
          İstanbul · <Saat />
          <br />
          <span className="kaydir anim" aria-hidden="true">
            kaydır ↓
          </span>
        </p>
      </div>
    </section>
  )
}

function Bolum({ app, index, total }: { app: App; index: number; total: number }) {
  const tel = useRef<HTMLDivElement>(null)

  // Ekranı kaplamak için gereken büyütme: telefonun ölçüsüne göre
  useLayoutEffect(() => {
    const size = () => {
      const t = tel.current
      if (!t || reducedMotion()) return
      const r = { w: t.offsetWidth, h: t.offsetHeight }
      const s = Math.max(window.innerWidth / r.w, window.innerHeight / r.h) * 1.04
      t.style.setProperty('--S', s.toFixed(3))
    }
    size()
    window.addEventListener('resize', size)
    return () => window.removeEventListener('resize', size)
  }, [])

  const ref = useScrollProgress<HTMLElement>('pin', (p) => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--a', easeOut(clamp(p / 0.4)).toFixed(4))
    el.style.setProperty('--b', easeOut(clamp((p - 0.32) / 0.2)).toFixed(4))
    el.style.setProperty('--c', easeIn(clamp((p - 0.84) / 0.16)).toFixed(4))
  })

  const n = (k: number) => String(k).padStart(2, '0')
  const style = { color: app.stage.fg, '--cizgi': app.stage.line } as CSSProperties

  return (
    <section ref={ref} className="sh-bolum" data-zemin={app.stage.bg} style={style} aria-labelledby={`app-${index}`}>
      <div className="sh-sahne">
        <div className="arka" aria-hidden="true">
          {app.name}
        </div>
        <div ref={tel} className="sh-tel">
          <img src={app.shot} alt={`${app.name} uygulamasının ekranı`} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
        </div>
        <div className="sh-bilgi sol">
          <span className="sh-no">
            Uygulama {n(index + 1)} / {n(total)}
          </span>
          <h2 id={`app-${index}`}>{app.name}</h2>
          <p className="slogan">{app.tagline}</p>
        </div>
        <div className="sh-bilgi sag">
          <p>{app.desc}</p>
          <ul className="sh-etiket" aria-label="Platformlar">
            {app.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <a className="sh-git" href={app.href}>
            {host(app.href)} ↗
          </a>
        </div>
      </div>
    </section>
  )
}

/* Yatay şerit. Kaydırma hızına göre hafifçe eğilir, durunca düzelir. */
function Serit() {
  const ray = useRef<HTMLDivElement>(null)
  const travel = useRef(0)
  const skew = useRef(0)
  const x = useRef(0)
  const wide = () => window.innerWidth > 760

  const paint = () => {
    const r = ray.current
    if (!r) return
    r.style.transform = wide() ? `translate3d(${x.current.toFixed(1)}px,0,0) skewX(${skew.current.toFixed(2)}deg)` : ''
  }

  const ref = useScrollProgress<HTMLElement>('pin', (p) => {
    x.current = -travel.current * p
    paint()
  })

  useLayoutEffect(() => {
    const section = ref.current
    const r = ray.current
    if (!section || !r) return
    const measure = () => {
      if (!wide() || reducedMotion()) {
        section.style.height = ''
        travel.current = 0
        return
      }
      travel.current = Math.max(0, r.scrollWidth - window.innerWidth)
      section.style.height = `${window.innerHeight + travel.current}px`
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [ref])

  useEffect(() => {
    if (reducedMotion()) return
    let last = window.scrollY
    let raf = 0
    const tick = () => {
      raf = 0
      skew.current *= 0.86
      if (Math.abs(skew.current) < 0.02) skew.current = 0
      paint()
      if (skew.current !== 0) raf = requestAnimationFrame(tick)
    }
    const onScroll = () => {
      const y = window.scrollY
      const v = y - last
      last = y
      skew.current = Math.max(-7, Math.min(7, skew.current + -v * 0.05))
      if (!raf) raf = requestAnimationFrame(tick)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  const all = [
    ...services.map((s) => ({ name: s.name, desc: s.desc, href: s.href, card: s.card ?? { bg: '#1a1a1a', fg: '#f2f2f2' } })),
    {
      name: 'Portfolyo',
      desc: 'Eymen’in kişisel sayfası: roller, projeler, iletişim.',
      href: 'https://eymen.akts.tr',
      card: { bg: '#ff5b4a', fg: '#140504' },
    },
  ]

  return (
    <section ref={ref} id="servisler" className="sh-serit" data-zemin="" aria-labelledby="sh-servisler">
      <div className="sh-sahne">
        <div ref={ray} className="sh-ray">
          <div className="sh-ray-baslik">
            <h2 id="sh-servisler">
              Siteler
              <br />
              ve servisler
            </h2>
            <p>Akts Studio’nun yayındaki siteleri. Her kart doğrudan açılır.</p>
          </div>
          {all.map((s, i) => (
            <a
              key={s.href}
              className="sh-kart"
              href={s.href}
              style={{ '--k-bg': s.card.bg, '--k-fg': s.card.fg } as CSSProperties}
            >
              <div>
                <div className="ust-satir">
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <span>{host(s.href)}</span>
                </div>
              </div>
              <div>
                <h3>{s.name}</h3>
                <p>{cumle(s.desc)}</p>
              </div>
              <div className="alt-satir">
                <span>Aç</span>
                <span className="ok" aria-hidden="true">
                  ↗
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

function Kisi() {
  const person = people[0]
  const ref = useScrollProgress<HTMLElement>('pin')
  if (!person) return null
  const links = [...person.links, { name: 'Discord', desc: 'nemy', href: DISCORD }]
  return (
    <section ref={ref} id="kisi" className="sh-kisi" data-zemin="" aria-labelledby="sh-kisi">
      <div className="sh-sahne">
        <div className="foto" style={{ backgroundImage: `url(${person.avatar})` }} aria-hidden="true" />
        <div className="yazi">
          {person.aka && <span className="aka">{person.aka}</span>}
          <h2 id="sh-kisi">{person.name}</h2>
          <p>Akts Studio’nun arkasındaki kişi. {person.role.replace(' · ', ' ve ')}.</p>
          <ul className="sh-baglar">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.name === 'Mail gönder' ? l.desc : l.name}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Son() {
  return (
    <footer className="sh-son" data-zemin="var(--sh-ters)">
      <div>
        <p className="soru">
          <a href="mailto:eymen@akts.tr">Bir şey mi yapıyoruz?</a>
          <span className="k" aria-hidden="true">
            Yazman yeterli.
          </span>
        </p>
        <a className="mail" href="mailto:eymen@akts.tr">
          eymen@akts.tr
        </a>
      </div>
      <div className="taban">
        <span>© {new Date().getFullYear()} Akts Studio · İstanbul</span>
        <nav aria-label="Alt bağlantılar">
          <a href="https://github.com/Akts-Studio">GitHub</a>
          <a href="https://eymen.akts.tr">Portfolyo</a>
          <a href="/gizlilik.html">Gizlilik</a>
        </nav>
      </div>
    </footer>
  )
}

export function Sahne() {
  const { layer, active } = useZemin()
  const stops = 2 + apps.length + 2

  useEffect(() => {
    document.documentElement.classList.add('sh')
    return () => document.documentElement.classList.remove('sh')
  }, [])

  return (
    <>
      <div ref={layer} className="sh-zemin" aria-hidden="true" />
      <Ust />
      <div className="sh-ilerleme" aria-hidden="true">
        {Array.from({ length: stops }, (_, i) => (
          <i key={i} data-on={i === active ? '' : undefined} />
        ))}
      </div>
      <main>
        <Giris first={apps[0]} />
        <div id="uygulamalar">
          {apps.map((app, i) => (
            <Bolum key={app.href} app={app} index={i} total={apps.length} />
          ))}
        </div>
        <Serit />
        <Kisi />
      </main>
      <Son />
    </>
  )
}
