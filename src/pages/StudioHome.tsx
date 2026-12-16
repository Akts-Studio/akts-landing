import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Sparkles, Compass, ShoppingBag, Film, Mail, Workflow, ShieldCheck, Moon, Sun, Code2, Globe } from 'lucide-react'
import { apps, people } from '@/data/site'
import './studio-home.css'

const UI_ACCENTS = [
  { name: 'Çivit', hex: '#6366f1' },
  { name: 'Gök', hex: '#0ea5e9' },
  { name: 'Zümrüt', hex: '#10b981' },
  { name: 'Mercan', hex: '#ff5b4a' },
]

function ContourHeroCanvas({ dark }: { dark: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let t = 0
    let w = 0
    let h = 0

    const resize = () => {
      const r = cv.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      cv.width = Math.max(1, Math.floor(w * dpr))
      cv.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const draw = () => {
      t += 0.008
      ctx.clearRect(0, 0, w, h)
      const lines = 11
      for (let i = 0; i < lines; i++) {
        const yBase = (h / (lines + 1)) * (i + 1)
        ctx.beginPath()
        for (let x = 0; x <= w; x += 18) {
          const nx = x / Math.max(1, w)
          const wave =
            Math.sin(nx * 5.2 + t + i * 0.45) * 20 +
            Math.cos(nx * 3.1 - t * 0.7 + i * 0.6) * 14
          const y = yBase + wave
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = dark
          ? `rgba(255,255,255,${0.035 + (i % 3) * 0.014})`
          : `rgba(15,23,42,${0.045 + (i % 3) * 0.016})`
        ctx.lineWidth = 1.15
        ctx.stroke()
      }
      if (!reduced) raf = requestAnimationFrame(draw)
    }

    draw()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [dark])

  return <canvas ref={ref} className="ah-hero-cv" aria-hidden="true" />
}

export function StudioHome() {
  const [dark, setDark] = useState(true)
  const [uiAccent, setUiAccent] = useState(UI_ACCENTS[0].hex)
  const [uiTab, setUiTab] = useState<'glass' | 'motion'>('glass')
  const [orbitBoost, setOrbitBoost] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  }, [dark])

  const founder = people[0]

  return (
    <div className="ah-root" data-mode={dark ? 'dark' : 'light'}>
      {/* Floating Liquid Glass Navbar */}
      <header className="ah-nav-wrap">
        <nav className="ah-nav" aria-label="Ana gezinme">
          <a href="/" className="ah-brand">
            <span className="ah-brand-dot" aria-hidden="true" />
            <strong>Akts Studio</strong>
          </a>
          <div className="ah-nav-links">
            <a href="#vitrin">Vitrin</a>
            <a href="#uygulamalar">Uygulamalar</a>
            <a href="#servisler">Servisler</a>
            <a href="#kurucu">Kurucu</a>
          </div>
          <div className="ah-nav-actions">
            <a href="https://ui.akts.tr" className="ah-nav-cta">
              Akts UI <ArrowUpRight className="size-3.5" />
            </a>
            <button
              type="button"
              className="ah-theme-btn"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? 'Açık tema' : 'Koyu tema'}
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </nav>
      </header>

      <main className="ah-main">
        {/* Hero */}
        <section className="ah-hero">
          <ContourHeroCanvas dark={dark} />
          <div className="ah-hero-inner">
            <div className="ah-hero-pill">
              <span className="ah-live-dot" />
              <span>İstanbul · Bağımsız Yazılım Stüdyosu</span>
            </div>
            <h1>
              Kendi dünyalarını kuran
              <br />
              <span>tasarım ve yazılım stüdyosu.</span>
            </h1>
            <p className="ah-hero-lead">
              Sıvı cam arayüz sistemleri, Quest 3S için çok oyunculu WebXR dünyaları, sıfır komisyonlu
              e-ticaret altyapısı ve kendi sunucularımızda çalışan mobil uygulamalar.
            </p>
            <div className="ah-hero-ctas">
              <a href="https://ui.akts.tr" className="ah-btn-primary">
                <Sparkles className="size-4" />
                Akts Studio UI
                <ArrowUpRight className="size-4" />
              </a>
              <a href="https://yorunge.akts.tr" className="ah-btn-ghost">
                <Compass className="size-4" />
                Yörünge’yi oyna
                <ArrowUpRight className="size-4" />
              </a>
            </div>
            <div className="ah-hero-stats">
              <div><strong>250+</strong><span>UI bileşeni</span></div>
              <div><strong>36</strong><span>WebXR adası</span></div>
              <div><strong>30+</strong><span>Mağaza teması</span></div>
              <div><strong>%100</strong><span>Kendi altyapısı</span></div>
            </div>
          </div>
        </section>

        {/* Flagship Worlds — Her ürün kendi görsel dilinde */}
        <section id="vitrin" className="ah-sec">
          <div className="ah-sec-head">
            <span className="ah-kicker">01 · ÖNE ÇIKAN DÜNYALAR</span>
            <h2>Her ürün kendi tasarım dilinde yaşar.</h2>
          </div>

          <div className="ah-bento">
            {/* 1. AKTS STUDIO UI — Liquid Glass & Interactive Accent Playground */}
            <article className="ah-card ah-card-ui" style={{ ['--ui-a' as string]: uiAccent }}>
              <div className="ah-card-top">
                <span className="ah-tag ah-tag-glass">
                  <Sparkles className="size-3.5" />
                  TASARIM SİSTEMİ
                </span>
                <a href="https://ui.akts.tr" className="ah-card-link">
                  ui.akts.tr <ArrowUpRight className="size-4" />
                </a>
              </div>

              <div className="ah-ui-stage">
                <div className="ah-ui-glass-demo">
                  <div className="ah-ui-demo-head">
                    <span className="ah-ui-orb" aria-hidden="true" />
                    <div>
                      <strong>Liquid Glass</strong>
                      <span>120 fps GPU · CSS · Swift · Dart · Kotlin</span>
                    </div>
                  </div>
                  <div className="ah-ui-demo-controls">
                    <div className="ah-ui-swatches" role="group" aria-label="Tema rengi">
                      {UI_ACCENTS.map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          style={{ background: c.hex }}
                          aria-pressed={uiAccent === c.hex}
                          onClick={() => setUiAccent(c.hex)}
                          aria-label={c.name}
                        />
                      ))}
                    </div>
                    <div className="ah-ui-seg">
                      <button type="button" aria-pressed={uiTab === 'glass'} onClick={() => setUiTab('glass')}>Sıvı cam</button>
                      <button type="button" aria-pressed={uiTab === 'motion'} onClick={() => setUiTab('motion')}>Yay fiziği</button>
                    </div>
                  </div>
                  <div className="ah-ui-demo-bar" data-mode={uiTab}>
                    <i />
                  </div>
                </div>
              </div>

              <div className="ah-card-copy">
                <h3>Akts Studio UI</h3>
                <p>
                  250+ etkileşimli React, mobil ve 3B bileşen. Tek kaynaktan 5 platforma token çıktısı,
                  CLI kurulumu ve yapay zekâ ajan becerisi.
                </p>
              </div>
            </article>

            {/* 2. YÖRÜNGE — Deep Sky-Indigo WebXR Co-Op World */}
            <article
              className="ah-card ah-card-yorunge"
              data-boost={orbitBoost || undefined}
              onPointerEnter={() => setOrbitBoost(true)}
              onPointerLeave={() => setOrbitBoost(false)}
            >
              <div className="ah-yr-stars" aria-hidden="true" />
              <div className="ah-card-top">
                <span className="ah-tag ah-tag-yr">
                  <Compass className="size-3.5" />
                  WEBXR CO-OP OYUN
                </span>
                <a href="https://yorunge.akts.tr" className="ah-card-link">
                  yorunge.akts.tr <ArrowUpRight className="size-4" />
                </a>
              </div>

              <div className="ah-yr-stage" aria-hidden="true">
                <div className="ah-yr-orbit ah-yr-orbit-1">
                  <span className="ah-yr-sat ah-yr-sat-gold" />
                </div>
                <div className="ah-yr-orbit ah-yr-orbit-2">
                  <span className="ah-yr-sat ah-yr-sat-cyan" />
                </div>
                <div className="ah-yr-island">
                  <span className="ah-yr-crystal" />
                </div>
                <div className="ah-yr-pills">
                  <span>Quest 3S</span>
                  <span>PC</span>
                  <span>Mobil</span>
                  <span>2–4 Kişi</span>
                </div>
              </div>

              <div className="ah-card-copy">
                <h3>Yörünge</h3>
                <p>
                  36 gökyüzü adasında takım çalışması, ışık bulmacaları, muhafız savaşları, sesli sohbet
                  ve yoldaş kozmetikleriyle tarayıcıda çalışan WebXR macerası.
                </p>
              </div>
            </article>

            {/* 3. PAKETSOFT — Bold Coral Commerce */}
            <article className="ah-card ah-card-paketsoft">
              <div className="ah-card-top">
                <span className="ah-tag ah-tag-ps">
                  <ShoppingBag className="size-3.5" />
                  E-TİCARET PLATFORMU
                </span>
                <a href="https://paketsoft.com" className="ah-card-link ah-card-link-dark">
                  paketsoft.com <ArrowUpRight className="size-4" />
                </a>
              </div>

              <div className="ah-ps-visual" aria-hidden="true">
                <div className="ah-ps-bars">
                  <span style={{ height: '46%' }} />
                  <span style={{ height: '68%' }} />
                  <span style={{ height: '58%' }} />
                  <span style={{ height: '86%' }} />
                  <span style={{ height: '100%' }} />
                </div>
                <div className="ah-ps-metrics">
                  <strong>%0</strong>
                  <span>Satış komisyonu · 30 tema · 66+ entegrasyon</span>
                </div>
              </div>

              <div className="ah-card-copy">
                <h3>PaketSoft</h3>
                <p>
                  İşletmelerin dakikalar içinde kendi mağazasını açtığı; görsel tema editörü, PayTR,
                  kargo ve muhasebe entegrasyonlu yerli e-ticaret altyapısı.
                </p>
              </div>
            </article>

            {/* 4. BLANKREEL — Crisp Studio Video API */}
            <article className="ah-card ah-card-blankreel">
              <div className="ah-card-top">
                <span className="ah-tag ah-tag-br">
                  <Film className="size-3.5" />
                  VİDEO API
                </span>
                <a href="https://blankreel.com" className="ah-card-link">
                  blankreel.com <ArrowUpRight className="size-4" />
                </a>
              </div>

              <div className="ah-br-timeline" aria-hidden="true">
                <div className="ah-br-track">
                  <span className="ah-br-clip" style={{ flex: 2 }}>SCENE 01</span>
                  <span className="ah-br-clip is-hi" style={{ flex: 3 }}>VOICE + CAPTIONS</span>
                  <span className="ah-br-clip" style={{ flex: 2 }}>9:16 EXPORT</span>
                </div>
                <code>POST /v1/render · n8n · Make · Zapier</code>
              </div>

              <div className="ah-card-copy">
                <h3>BlankReel</h3>
                <p>
                  Kodu ve veriyi tek API çağrısıyla TikTok, Shorts ve Reels için dikey videoya dönüştüren
                  otomatik üretim motoru.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* Mobile Apps — Her uygulama kendi atmosferinde */}
        <section id="uygulamalar" className="ah-sec">
          <div className="ah-sec-head">
            <span className="ah-kicker">02 · MOBİL UYGULAMALAR</span>
            <h2>Cepte ve saatte her gün kullanılan uygulamalar.</h2>
          </div>

          <div className="ah-apps-grid">
            {apps.map((app) => (
              <a
                key={app.name}
                href={app.href}
                className="ah-app-card"
                style={{
                  background: app.stage.bg,
                  color: app.stage.fg,
                  ['--app-glow' as string]: app.stage.glow,
                }}
              >
                <div className="ah-app-top">
                  <div className="ah-app-tags">
                    {app.tags.map((t) => <span key={t}>{t}</span>)}
                  </div>
                  <ArrowUpRight className="size-4 ah-app-arr" />
                </div>
                <div className="ah-app-phone">
                  <img src={app.shot} alt={`${app.name} ekran görüntüsü`} loading="lazy" />
                </div>
                <div className="ah-app-copy">
                  <h3>{app.name}</h3>
                  <strong>{app.tagline}</strong>
                  <p>{app.desc}</p>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Infrastructure & Services */}
        <section id="servisler" className="ah-sec">
          <div className="ah-sec-head">
            <span className="ah-kicker">03 · SERVİSLER VE ALTYAPI</span>
            <h2>Kendi sunucularımızda çalışan araçlar.</h2>
          </div>

          <div className="ah-srv-grid">
            <a href="https://mail.akts.tr" className="ah-srv-card">
              <span className="ah-srv-ic" style={{ color: '#3b82f6' }}><Mail className="size-5" /></span>
              <div>
                <strong>Aktaş Mail</strong>
                <p>Passkey ile giriş yapan, kendi eğittiğimiz %97,1 doğruluklu ONNX Türkçe spam filtreli posta kutusu.</p>
              </div>
              <ArrowUpRight className="size-4 ah-srv-arr" />
            </a>

            <a href="https://n8n.akts.tr" className="ah-srv-card">
              <span className="ah-srv-ic" style={{ color: '#ec4899' }}><Workflow className="size-5" /></span>
              <div>
                <strong>n8n Otomasyon</strong>
                <p>Stüdyo içi veri akışları, yayın bildirimleri ve arka plan işleri için barındırılan otomasyon motoru.</p>
              </div>
              <ArrowUpRight className="size-4 ah-srv-arr" />
            </a>

            <a href="https://github.com/Akts-Studio/turkce-spam-modeli" className="ah-srv-card">
              <span className="ah-srv-ic" style={{ color: '#10b981' }}><ShieldCheck className="size-5" /></span>
              <div>
                <strong>Türkçe Spam Modeli</strong>
                <p>Türkçe e-posta trafiği için sıfırdan eğitilmiş açık kaynaklı ONNX sınıflandırma modeli.</p>
              </div>
              <ArrowUpRight className="size-4 ah-srv-arr" />
            </a>
          </div>
        </section>

        {/* Founder */}
        <section id="kurucu" className="ah-sec ah-founder-sec">
          <div className="ah-founder-card">
            <div className="ah-founder-left">
              <img src={founder.avatar} alt={founder.name} className="ah-founder-av" />
              <div>
                <span className="ah-kicker">KURUCU</span>
                <h3>{founder.name}</h3>
                <p>PaketSoft ve Akts Studio kurucusu · BlankReel geliştiricisi · İstanbul</p>
              </div>
            </div>
            <div className="ah-founder-links">
              <a href="https://eymen.akts.tr"><Globe className="size-4" /> eymen.akts.tr</a>
              <a href="https://github.com/eymenaktas"><Code2 className="size-4" /> GitHub</a>
              <a href="https://github.com/Akts-Studio"><Code2 className="size-4" /> Akts Studio</a>
              <a href="mailto:eymen@akts.tr"><Mail className="size-4" /> eymen@akts.tr</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="ah-footer">
        <span>© {new Date().getFullYear()} Akts Studio · İstanbul</span>
        <div className="ah-footer-links">
          <a href="https://ui.akts.tr">Akts UI</a>
          <a href="https://yorunge.akts.tr">Yörünge</a>
          <a href="https://paketsoft.com">PaketSoft</a>
          <a href="/gizlilik">Gizlilik</a>
        </div>
      </footer>
    </div>
  )
}
